import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { kirimNotifServer, type TujuanNotif } from '@/lib/notifikasi/kirim-server';
import { appLink } from '@/lib/sistem/app-url';
import { catatCron } from '@/lib/sistem/cron-catat';
import { kirimAlertKesehatan } from '@/lib/kesehatan/server';
import { pesanGalat } from '@/lib/galat/pesan';
import { SLA_JAM, SLA_JAM_BAWAAN, STATUS_DIPANTAU_SLA } from '@/lib/tiket/sla';
import { msStempel } from '@/lib/tiket/tenggat';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const ESCALATION_HOURS = SLA_JAM;
const DEFAULT_HOURS = SLA_JAM_BAWAAN;
const SERENTAK = 4;
const BATAS_MULAI_MS = 35_000;
const JEDA_ULANG_MS = 20 * 3_600_000;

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
      `${hasil.escalated} ticket dieskalasi${hasil.tertunda ? `, ${hasil.tertunda} ditunda ke putaran berikutnya` : ''} (WA ${hasil.whatsapp}, Telegram ${hasil.telegram}, gagal ${hasil.gagal}) · ${dibersihkan} catatan login lama · ${notifDibersihkan} notifikasi dibaca >90 hari dibersihkan`);
    const alert = await kirimAlertKesehatan(supabase);
    return { ...hasil, loginDibersihkan: dibersihkan, notifDibersihkan, alertKesehatan: alert };
  } catch (e) {
    await catatCron(supabase, 'escalate', false, (e as Error).message ?? 'gagal');
    throw e;
  }
}

type TiketDipantau = {
  id: string; project_name: string; issue_case: string; assign_name: string | null; status: string | null; priority: string | null;
  created_at: string; escalation_notified_at: string | null; activity_logs: { created_at: string }[] | null;
};
type Penerima = TujuanNotif & { full_name?: string | null };

function jamIdle(t: TiketDipantau, kini: number): number {
  const log = (t.activity_logs ?? []).map(l => msStempel(l.created_at)).filter(Number.isFinite);
  return (kini - (log.length ? Math.max(...log) : msStempel(t.created_at))) / 3_600_000;
}

function perluDikabari(t: TiketDipantau, kini: number): boolean {
  if (!(jamIdle(t, kini) >= (ESCALATION_HOURS[t.priority ?? 'Medium'] ?? DEFAULT_HOURS))) return false;
  return !t.escalation_notified_at || kini - msStempel(t.escalation_notified_at) >= JEDA_ULANG_MS;
}

function pesanEskalasi(t: TiketDipantau, kini: number): string {
  const jam = jamIdle(t, kini);
  const lama = jam < 1 ? `${Math.round(jam * 60)} menit` : `${Math.floor(jam)} jam`;
  return [
    `⚠️ *[ESKALASI] Tiket Idle ${lama}*`,
    '━━━━━━━━━━━━━━━━━━',
    `📌 *Project :* ${t.project_name}`,
    `⚠️ *Issue   :* ${t.issue_case}`,
    `🔴 *Status  :* ${t.status}`,
    `👷 *Handler :* ${t.assign_name || '-'}`,
    `⏱️ *Idle    :* ${lama}`,
    '━━━━━━━━━━━━━━━━━━',
    'Mohon segera ditindaklanjuti.',
    `🔗 ${appLink()}`,
  ].join('\n');
}

async function muatPenerima(supabase: ReturnType<typeof klienCron>, daftar: TiketDipantau[]) {
  const nama = Array.from(new Set(daftar.map(t => t.assign_name).filter((n): n is string => !!n)));
  const [handler, admin] = await Promise.all([
    nama.length ? supabase.from('users').select('full_name, phone_number, telegram_chat_id').in('full_name', nama) : Promise.resolve({ data: [], error: null }),
    supabase.from('users').select('phone_number, telegram_chat_id').or('role.in.(admin,superadmin),access_level.eq.full'),
  ]);
  const galat = handler.error ?? admin.error;
  if (galat) throw new Error(`Daftar penerima tidak terbaca: ${galat.message}`);
  const senama = (n: string | null) => ((handler.data ?? []) as Penerima[]).filter(u => u.full_name === n);
  return (t: TiketDipantau): TujuanNotif[] => {
    const milik = senama(t.assign_name);
    return [...(milik.length === 1 ? milik : []), ...((admin.data ?? []) as Penerima[])];
  };
}

async function runEscalation(supabase: ReturnType<typeof klienCron>) {
  const mulai = Date.now();
  const { data, error } = await supabase
    .from('tickets')
    .select('id, project_name, issue_case, assign_name, status, priority, created_at, escalation_notified_at, activity_logs(created_at)')
    .in('status', STATUS_DIPANTAU_SLA)
    .not('is_deleted', 'is', true);
  if (error) throw new Error(`Daftar ticket tidak terbaca: ${error.message}`);

  const kiriman = { whatsapp: 0, telegram: 0, gagal: 0 };
  const antre = ((data ?? []) as TiketDipantau[]).filter(t => perluDikabari(t, mulai))
    .sort((a, b) => jamIdle(b, mulai) - jamIdle(a, mulai));
  if (!antre.length) return { escalated: 0, tertunda: 0, ...kiriman };

  const penerimaTiket = await muatPenerima(supabase, antre);
  const ids: string[] = [];
  const kerja = async () => {
    while (antre.length && Date.now() - mulai < BATAS_MULAI_MS) {
      const tiket = antre.shift()!;
      const h = await kirimNotifServer(penerimaTiket(tiket), pesanEskalasi(tiket, mulai), 'system.overdue_escalation');
      kiriman.whatsapp += h.whatsapp; kiriman.telegram += h.telegram; kiriman.gagal += h.gagal;
      const { error: gagalCatat } = await supabase.from('tickets')
        .update({ escalation_notified_at: new Date().toISOString() }).eq('id', tiket.id);
      if (gagalCatat) console.error(`[eskalasi] waktu kabar ticket ${tiket.id} tidak tercatat: ${gagalCatat.message}`);
      ids.push(tiket.id);
    }
  };
  await Promise.all(Array.from({ length: SERENTAK }, kerja));
  return { escalated: ids.length, tertunda: antre.length, ids, ...kiriman };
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
