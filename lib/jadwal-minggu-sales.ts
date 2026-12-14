export interface BarisJadwalMinggu {
  id: string; project_name: string | null; category: string | null; status: string | null; assign_name: string | null;
  installer_name: string | null; address: string | null; due_date: string | null; due_time: string | null;
}

export interface AcaraMinggu {
  kunci: string; jam: string; kegiatan: string; customer: string; lokasi: string; alamat: string;
  tim: string[]; installer: string[]; selesai: boolean;
}

export interface HariMinggu { tanggal: string; label: string; acara: AcaraMinggu[] }

const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const keUtc = (tgl: string) => new Date(`${tgl}T00:00:00Z`);
const bersih = (s: string | null) => (s ?? '').trim();
const tambahUnik = (daftar: string[], nama: string) => { if (nama && !daftar.includes(nama)) daftar.push(nama); };

export const geserTanggal = (tgl: string, hari: number) => new Date(keUtc(tgl).getTime() + hari * 86_400_000).toISOString().slice(0, 10);

export const fmtTanggal = (tgl: string) => {
  const d = keUtc(tgl);
  return `${d.getUTCDate()} ${NAMA_BULAN[d.getUTCMonth()]}`;
};

export const lokasiSingkat = (alamat: string | null) => bersih(alamat).split(',')[0].trim();

export function susunJadwalMinggu(daftar: BarisJadwalMinggu[], mulai: string): HariMinggu[] {
  const hari = Array.from({ length: 7 }, (_, i) => geserTanggal(mulai, i));
  const per = new Map<string, Map<string, AcaraMinggu>>(hari.map(t => [t, new Map()]));
  for (const r of daftar) {
    const tgl = bersih(r.due_date).slice(0, 10);
    const isi = per.get(tgl);
    if (!isi || r.status === 'cancelled') continue;
    const jam = bersih(r.due_time).slice(0, 5);
    const kunci = [jam, bersih(r.project_name).toLowerCase(), lokasiSingkat(r.address).toLowerCase(), bersih(r.category).toLowerCase()].join('|');
    let a = isi.get(kunci);
    if (!a) {
      a = {
        kunci: `${tgl}:${r.id}`, jam, kegiatan: bersih(r.category) || 'Jadwal', customer: bersih(r.project_name) || '—',
        lokasi: lokasiSingkat(r.address), alamat: bersih(r.address), tim: [], installer: [], selesai: true,
      };
      isi.set(kunci, a);
    }
    tambahUnik(a.tim, bersih(r.assign_name));
    tambahUnik(a.installer, bersih(r.installer_name));
    a.selesai = a.selesai && r.status === 'done';
  }
  return hari
    .map(t => ({
      tanggal: t,
      label: `${NAMA_HARI[keUtc(t).getUTCDay()]} ${keUtc(t).getUTCDate()}`,
      acara: [...(per.get(t)?.values() ?? [])].sort((a, b) => (a.jam || '99').localeCompare(b.jam || '99') || a.customer.localeCompare(b.customer)),
    }))
    .filter((h, i) => i < 6 || h.acara.length > 0);
}

export const jumlahAcara = (hari: HariMinggu[]) => hari.reduce((n, h) => n + h.acara.length, 0);
