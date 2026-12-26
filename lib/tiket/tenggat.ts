export const JAM_TENGGAT_BAWAAN = 48;

export interface SetelanTenggat {
  ticket_id: string | null;
  due_date: string | null;
  due_hours: number | null;
  created_at?: string | null;
}

export interface TiketTenggat {
  id: string;
  status?: string | null;
  created_at?: string | null;
  activity_logs?: { new_status?: string | null; created_at?: string | null }[] | null;
}

const JAM_MS = 3_600_000;
const TIDAK_DINILAI = ['Cancelled', 'Rejected'];

export const tiketDihitung = (status: string | null | undefined) => !TIDAK_DINILAI.includes(status ?? '');

export const tiketTerbuka = (status: string | null | undefined) => tiketDihitung(status) && status !== 'Solved';

export function msStempel(nilai: string): number {
  return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(nilai) ? `${nilai}T00:00:00Z` : /[zZ]|[+-]\d{2}:?\d{2}$/.test(nilai) ? nilai : `${nilai}Z`);
}

export function tenggatTiket(tiket: TiketTenggat, setelan: SetelanTenggat[]): Date | null {
  const dibuat = tiket.created_at ? msStempel(tiket.created_at) : NaN;
  const punya = setelan.filter(s => s.ticket_id === tiket.id)
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))[0];
  if (punya?.due_date) return new Date(msStempel(punya.due_date));
  if (!Number.isFinite(dibuat)) return null;
  return new Date(dibuat + (punya?.due_hours || JAM_TENGGAT_BAWAAN) * JAM_MS);
}

export function msSelesai(tiket: TiketTenggat): number | null {
  const waktu = (tiket.activity_logs ?? []).filter(l => l.new_status === 'Solved' && l.created_at).map(l => msStempel(l.created_at!)).filter(Number.isFinite);
  return waktu.length ? Math.max(...waktu) : null;
}

export function jamPenyelesaian(tiket: TiketTenggat): number | null {
  const selesai = tiket.status === 'Solved' ? msSelesai(tiket) : null;
  const dibuat = tiket.created_at ? msStempel(tiket.created_at) : NaN;
  return selesai !== null && Number.isFinite(dibuat) ? Math.max(0, selesai - dibuat) / JAM_MS : null;
}

export function rataHariPenyelesaian(tiket: TiketTenggat[]): number | null {
  const jam = tiket.map(jamPenyelesaian).filter((j): j is number => j !== null);
  return jam.length ? jam.reduce((a, b) => a + b, 0) / jam.length / 24 : null;
}

export function tiketLewatTenggat(tiket: TiketTenggat, setelan: SetelanTenggat[], kini = Date.now()): boolean {
  const tenggat = tenggatTiket(tiket, setelan)?.getTime();
  if (tenggat === undefined) return false;
  if (tiket.status !== 'Solved') return kini > tenggat;
  const selesai = msSelesai(tiket);
  return selesai !== null && selesai > tenggat;
}

export function hitungTelatKPI(tiket: TiketTenggat[], setelan: SetelanTenggat[], kini = Date.now()) {
  const telat = tiket.filter(t => tiketDihitung(t.status) && tiketLewatTenggat(t, setelan, kini));
  const selesaiTelat = telat.filter(t => t.status === 'Solved').length;
  return { total: telat.length, selesaiTelat, masihTelat: telat.length - selesaiTelat };
}
