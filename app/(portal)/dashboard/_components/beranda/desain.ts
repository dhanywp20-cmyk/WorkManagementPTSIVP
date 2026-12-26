import { sisaHari } from '@/lib/tampilan/papan';

export interface BarisDesain {
  id: string; nama: string; status: string; dibuat: string; tenggat: string | null; pic: string;
}

export interface HasilDesain {
  total: number; selesai: number; persen: number;
  berjalan: BarisDesain[];
}

export const LABEL_STATUS_DESAIN: Record<string, string> = {
  pending: 'Menunggu approval', approved: 'Disetujui', in_progress: 'Dikerjakan',
};

export const tahapDesain = (berjalan: BarisDesain[]) => Object.entries(LABEL_STATUS_DESAIN)
  .map(([status, label]) => ({ status, label, jumlah: berjalan.filter(r => r.status === status).length }))
  .filter(t => t.jumlah > 0);

const SELESAI = 'completed';
const DITOLAK = 'rejected';

export function hitungDesain(baris: BarisDesain[] | null | undefined, mulai: string, akhir: string, kini = new Date()): HasilDesain {
  const aktif = (baris ?? []).filter(r => r.status !== DITOLAK);
  const periode = aktif.filter(r => r.dibuat >= mulai && r.dibuat <= akhir);
  const selesai = periode.filter(r => r.status === SELESAI).length;
  const berjalan = aktif.filter(r => r.status !== SELESAI).sort((a, b) => {
    const da = sisaHari(a.tenggat, kini), db = sisaHari(b.tenggat, kini);
    if (da !== db) return da === null ? 1 : db === null ? -1 : da - db;
    return a.dibuat.localeCompare(b.dibuat);
  });
  return { total: periode.length, selesai, persen: periode.length ? (selesai / periode.length) * 100 : 0, berjalan };
}
