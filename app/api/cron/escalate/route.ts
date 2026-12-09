import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendWANotif } from '@/lib/wa/inti';
import '@/lib/wa/server';
import { appLink } from '@/lib/app-url';
import { catatCron } from '@/lib/cron-catat';
import { kirimAlertKesehatan } from '@/lib/kesehatan/server';
import { pesanGalat } from '@/lib/galat/pesan';

export const dynamic = 'force-dynamic';

const ESCALATION_HOURS: Record<string, number> = {
  Critical : 4,
  High     : 12,
  Medium   : 24,
  Low      : 48,
};
const DEFAULT_HOURS = 24;

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get('authorization');
  if (auth === `Bearer ${secret}`) return true;
  if (request.headers.get('x-cron-secret') === secret) return true;
  return false;
}

function klienCron() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) } },
  );
}

async function bersihkanLoginLama(supabase: ReturnType<typeof klienCron>) {
  const batas = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { count } = await supabase.from('login_attempts').delete({ count: 'exact' }).lt('attempted_at', batas);
  return count ?? 0;
}

async function bersihkanNotifLama(supabase: ReturnType<typeof klienCron>) {
  const batas = new Date(Date.now() - 90 * 86_400_000).toISOString();
  const { count } = await supabase.from('notifications').delete({ count: 'exact' }).eq('is_read', true).lt('created_at', batas);
  return count ?? 0;
}

async function jalankanCron() {
  const supabase = klienCron();
  try {
    const hasil = await runEscalation(supabase);
    const [dibersihkan, notifDibersihkan] = await Promise.all([
      bersihkanLoginLama(supabase).catch(() => 0),
      bersihkanNotifLama(supabase).catch(() => 0),
    ]);
    await catatCron(supabase, 'escalate', true,
      `${hasil.escalated} ticket dieskalasi · ${dibersihkan} catatan login lama · ${notifDibersihkan} notifikasi dibaca >90 hari dibersihkan`);
    const alert = await kirimAlertKesehatan(supabase);
    return { ...hasil, loginDibersihkan: dibersihkan, notifDibersihkan, alertKesehatan: alert };
  } catch (e) {
    await catatCron(supabase, 'escalate', false, (e as Error).message ?? 'gagal');
    throw e;
  }
}

async function runEscalation(supabase: ReturnType<typeof klienCron>) {

  const { data: tickets } = await supabase
    .from('tickets')
    .select('id, project_name, issue_case, assign_name, status, priority, created_at, escalation_notified_at, activity_logs(created_at)')
    .in('status', ['Pending', 'Call', 'Onsite', 'In Progress', 'Waiting sparepart', 'Waiting PO from Sales', 'Submit RMA']);

  if (!tickets?.length) return { escalated: 0 };

  const now = Date.now();
  const escalatedIds: string[] = [];

  for (const ticket of tickets) {
    const threshold = ESCALATION_HOURS[ticket.priority ?? 'Medium'] ?? DEFAULT_HOURS;
    const logs = (ticket.activity_logs ?? []) as { created_at: string }[];
    const lastActivity = logs.length
      ? Math.max(...logs.map(l => new Date(l.created_at).getTime()))
      : new Date(ticket.created_at).getTime();

    const hoursIdle = (now - lastActivity) / 3_600_000;
    if (hoursIdle < threshold) continue;

    if (ticket.escalation_notified_at) {
      const lastEsc = new Date(ticket.escalation_notified_at).getTime();
      if (now - lastEsc < 24 * 3_600_000) continue;
    }

    const { data: handlerUser } = await supabase
      .from('users')
      .select('phone_number, full_name')
      .eq('full_name', ticket.assign_name)
      .maybeSingle();

    const { data: admins } = await supabase
      .from('users')
      .select('phone_number')
      .or('role.in.(admin,superadmin),access_level.eq.full')
      .not('phone_number', 'is', null);

    const hoursStr = hoursIdle < 1
      ? `${Math.round(hoursIdle * 60)} menit`
      : `${Math.floor(hoursIdle)} jam`;

    const waMsg = [
      `⚠️ *[ESKALASI] Tiket Idle ${hoursStr}*`,
      '━━━━━━━━━━━━━━━━━━',
      `📌 *Project :* ${ticket.project_name}`,
      `⚠️ *Issue   :* ${ticket.issue_case}`,
      `🔴 *Status  :* ${ticket.status}`,
      `👷 *Handler :* ${ticket.assign_name || '-'}`,
      `⏱️ *Idle    :* ${hoursStr}`,
      '━━━━━━━━━━━━━━━━━━',
      'Mohon segera ditindaklanjuti.',
      `🔗 ${appLink()}`,
    ].join('\n');

    const targets: string[] = [];
    if (handlerUser?.phone_number) targets.push(handlerUser.phone_number);
    (admins ?? []).forEach((a) => {
      if (a.phone_number && !targets.includes(a.phone_number)) targets.push(a.phone_number);
    });

    await Promise.allSettled(
      targets.map(phone => sendWANotif({ type: 'reminder_wa', event: 'system.overdue_escalation', target: phone, message: waMsg }))
    );

    await supabase
      .from('tickets')
      .update({ escalation_notified_at: new Date().toISOString() })
      .eq('id', ticket.id);

    escalatedIds.push(ticket.id);
  }

  return { escalated: escalatedIds.length, ids: escalatedIds };
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const result = await jalankanCron();
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: pesanGalat(e) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const result = await jalankanCron();
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: pesanGalat(e) }, { status: 500 });
  }
}
