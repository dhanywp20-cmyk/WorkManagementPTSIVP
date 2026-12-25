export interface AkunEvent {
  id: string;
  full_name: string | null;
  username: string | null;
  sales_division: string | null;
  team_type: string | null;
  jabatan: string | null;
  created_at: string | null;
}

export interface Pengaturan {
  aktif: boolean;
  kode: string;
  berlakuSampai: string | null;
  dariEnv?: boolean;
  jumlahAkunEvent?: number;
  daftarAkun?: AkunEvent[];
}

export const tglSingkat = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export function keInputLokal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function acakKode(): string {
  const huruf = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let hasil = '';
  const acak = new Uint32Array(10);
  crypto.getRandomValues(acak);
  for (let i = 0; i < 10; i++) hasil += huruf[acak[i] % huruf.length];
  return hasil;
}
