import { modulBoleh } from '../lisensi/klien';

export const KUNCI_DASBOR_WIDGET = 'dasbor_widget';
export const EVENT_DASBOR_WIDGET = 'dasbor-widget-berubah';

export const DAFTAR_WIDGET = [
  { kunci: 'ringkasan', label: 'Angka utama', ket: 'Lima angka utama per menu dan daftar hal yang perlu ditindak di bagian atas.', bagian: 'Atas' },
  { kunci: 'ringkasan-saya', label: 'Ringkasan saya', ket: 'Hanya untuk anggota tim: tiket, jadwal, keterlambatan, Daily Report, dan nilai quiz milik sendiri.', bagian: 'Atas' },
  { kunci: 'request-design', modul: 'request-design-project', label: 'Request Design Project', ket: 'Request design selesai pada periode & yang masih berjalan.', bagian: 'Atas' },
  { kunci: 'jadwal-tim', modul: 'reminder-schedule', label: 'Jadwal tim', ket: 'Papan jadwal satu minggu per anggota tim, bisa digeser ke minggu lain.', bagian: 'Atas' },
  { kunci: 'terlambat', modul: 'ticket-troubleshooting|reminder-schedule', label: 'Terlambat', ket: 'Tiket & jadwal yang saat ini lewat tenggat, dari yang paling lama.', bagian: 'Atas' },
  { kunci: 'alur-kerja', modul: 'ticket-troubleshooting|reminder-schedule', label: 'Grafik alur kerja', ket: 'Grafik harian tiket / jadwal selesai vs belum.', bagian: 'Atas' },
  { kunci: 'piket', modul: 'picket-showroom', label: 'Piket Showroom', ket: 'Petugas piket hari ini dan daftar piket Senin–Jumat.', bagian: 'Atas' },
  { kunci: 'agenda', label: 'Agenda Saya', ket: 'Panel kanan: tugas & agenda pengguna yang membuka dashboard.', bagian: 'Samping' },
  { kunci: 'daily-report-tim', modul: 'daily-report', label: 'Daily Report tim', ket: 'Lingkaran Daily Report hari ini (manual / otomatis / kosong) di kiri tabel Kinerja anggota tim.', bagian: 'Bawah' },
  { kunci: 'kinerja-tim', label: 'Kinerja anggota tim', ket: 'Tabel per orang: jadwal minggu ini, tiket pada periode, tiket terbuka & terlambat saat ini, Daily Report 7 hari, skor quiz (hanya admin), tugas hari ini.', bagian: 'Bawah' },
  { kunci: 'menunggu-keputusan', label: 'Menunggu keputusan', ket: 'Approval tiket, jadwal, desain, tech note, akun baru, serta request yang paling lama menunggu.', bagian: 'Bawah' },
  { kunci: 'sumber-tiket', modul: 'ticket-troubleshooting', label: 'Sumber tiket', ket: '4 mini pie: produk, divisi, handler, status.', bagian: 'Bawah' },
  { kunci: 'unit-di-luar', modul: 'unit-movement', label: 'Unit di luar', ket: 'Unit pinjaman bertenggat yang belum kembali.', bagian: 'Bawah' },
  { kunci: 'tren-tiket', modul: 'ticket-troubleshooting', label: 'Tren tiket tahunan', ket: 'Grafik tiket per bulan tahun ini.', bagian: 'Bawah' },
  { kunci: 'waktu-tiket', modul: 'ticket-troubleshooting', label: 'Waktu penyelesaian tiket', ket: 'Lama pengerjaan tiket pada periode, sebarannya, dan persentase yang tepat waktu.', bagian: 'Bawah' },
  { kunci: 'tiket-terlama', modul: 'ticket-troubleshooting', label: 'Tiket terlama', ket: 'Tiket terbuka paling lama.', bagian: 'Bawah' },
  { kunci: 'project-progress', modul: 'project-progress', label: 'Project Progress', ket: 'Proyek berjalan dengan target terdekat.', bagian: 'Bawah' },
  { kunci: 'nilai-sales', modul: 'form-bast', label: 'Nilai dari Sales', ket: 'Rata-rata nilai review Demo & BAST per jenis penilaian.', bagian: 'Bawah' },
  { kunci: 'pembelajaran', modul: 'learning-center', label: 'Pembelajaran tim', ket: 'Tingkat lulus quiz & Tech Note.', bagian: 'Bawah' },
] as const;

export type KunciWidget = (typeof DAFTAR_WIDGET)[number]['kunci'];

export type PengaturanDasbor = {
  sembunyi: KunciWidget[];
  latarRedup: boolean;
};

export const DASBOR_BAWAAN: PengaturanDasbor = { sembunyi: [], latarRedup: true };

const SEMUA = new Set<string>(DAFTAR_WIDGET.map(w => w.kunci));

export function rapikanDasbor(nilai: unknown): PengaturanDasbor {
  let o: unknown = nilai;
  if (typeof o === 'string') { try { o = JSON.parse(o); } catch { o = null; } }
  const r = (o && typeof o === 'object' && !Array.isArray(o) ? o : {}) as Record<string, unknown>;
  const sembunyi = Array.isArray(r.sembunyi) ? [...new Set(r.sembunyi.filter((k): k is KunciWidget => typeof k === 'string' && SEMUA.has(k)))] : [];
  return { sembunyi, latarRedup: typeof r.latarRedup === 'boolean' ? r.latarRedup : DASBOR_BAWAAN.latarRedup };
}

const MODUL_WIDGET = new Map<string, string>(DAFTAR_WIDGET.flatMap(w => ('modul' in w ? [[w.kunci, w.modul]] : [])));

export const widgetTersedia = (k: string) => { const m = MODUL_WIDGET.get(k); return !m || m.split('|').some(modulBoleh); };

export const tampil = (p: PengaturanDasbor, k: KunciWidget) => !p.sembunyi.includes(k) && widgetTersedia(k);

export function susunBaris<K extends string>(item: { kunci: K; lebar: number }[], kolom: number): Record<K, number> {
  const baris: { kunci: K; lebar: number }[][] = [];
  let isi = 0;
  for (const it of item) {
    if (!baris.length || isi + it.lebar > kolom) { baris.push([]); isi = 0; }
    baris[baris.length - 1].push(it);
    isi += it.lebar;
  }
  const hasil = {} as Record<K, number>;
  for (const b of baris) {
    const total = b.reduce((n, x) => n + x.lebar, 0);
    let sisa = kolom;
    b.forEach((x, i) => {
      const lebar = i === b.length - 1 ? Math.max(1, sisa) : Math.max(1, Math.round((x.lebar * kolom) / total));
      hasil[x.kunci] = lebar;
      sisa -= lebar;
    });
  }
  return hasil;
}
