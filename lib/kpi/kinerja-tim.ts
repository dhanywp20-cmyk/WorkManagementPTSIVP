import type { DeretKPI, QuizAnggota } from './dasbor';
import { jadwalTerlambat, kelompokJadwal, tiketTerlambat } from './terlambat';
import { tiketDihitung, tiketTerbuka } from '../tiket/tenggat';

export type StatusHarian = 'manual' | 'otomatis' | 'kosong';

export interface DataMinggu {
  hari: string[];
  jadwalPer: Record<string, string[]>;
  lapor: string[];
  aktif: string[];
  libur?: string[];
}

export interface AnggotaRingkas {
  id: string;
  username: string;
  name: string;
  jadwal: string[];
  tiket: string[];
}

export interface HariLapor { tanggal: string; label: string; status: StatusHarian | 'libur' | 'nanti' }

export interface LaporHarian {
  tanggal: string; label: string; keadaan: 'berjalan' | 'libur' | 'nanti';
  manual: number; otomatis: number; kosong: number;
}

export interface BarisKinerja {
  id: string;
  nama: string;
  inisial: string;
  jadwalMinggu: number;
  tiket: number;
  tiketSelesai: number;
  tiketTerbuka: number;
  terlambatTiket: number;
  terlambatJadwal: number;
  terlambat: number;
  lapor: HariLapor[];
  terisi: number;
  hariWajib: number;
  quiz: QuizAnggota | null;
  tugas: { jenis: 'jadwal' | 'tiket' | 'kosong'; teks: string; rinci: string };
}

export interface RingkasKinerja {
  baris: BarisKinerja[];
  total: {
    anggota: number; jadwalMinggu: number; tiket: number; tiketTerbuka: number; terlambat: number;
    laporHariIni: number; terisi: number; hariWajib: number; bertugas: number; quizRata: number | null;
  };
}

export const BATAS_LULUS_QUIZ = 75;
export const BATAS_TERLAMBAT = 3;
export const BATAS_GESER_MINGGU = 12;
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const kunci = (s: string | undefined) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const keUtc = (s: string) => new Date(`${s}T00:00:00Z`);

export const labelHari = (tgl: string) => `${HARI[keUtc(tgl).getUTCDay()]} ${keUtc(tgl).getUTCDate()}`;
export const akhirPekan = (tgl: string) => [0, 6].includes(keUtc(tgl).getUTCDay());
export const hariDariSenin = (mulai: string) => Array.from({ length: 7 }, (_, i) => new Date(keUtc(mulai).getTime() + i * 86_400_000).toISOString().slice(0, 10));

export function labelMinggu(geser: number): string {
  if (geser === 0) return 'minggu ini';
  if (geser === -1) return 'minggu lalu';
  if (geser === 1) return 'minggu depan';
  return geser < 0 ? `${-geser} minggu lalu` : `${geser} minggu lagi`;
}

export function inisial(nama: string): string {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  if (!kata.length) return '?';
  return (kata.length === 1 ? kata[0].slice(0, 2) : kata[0][0] + kata[1][0]).toUpperCase();
}

interface HitungTiket { n: number; selesai: number; terbuka: number; telat: number }
const TANPA_TIKET: HitungTiket = { n: 0, selesai: 0, terbuka: 0, telat: 0 };

const ringkasDaftar = (d: string[]) => d[0] + (d.length > 1 ? ` +${d.length - 1}` : '');

function tugasDari(a: AnggotaRingkas, proyekMinggu: string[], mingguIni: boolean): BarisKinerja['tugas'] {
  if (!mingguIni) {
    return proyekMinggu.length
      ? { jenis: 'jadwal', teks: ringkasDaftar(proyekMinggu), rinci: `Jadwal: ${proyekMinggu.join(', ')}` }
      : { jenis: 'kosong', teks: 'Tanpa jadwal', rinci: 'Tidak ada jadwal pada minggu ini' };
  }
  if (a.jadwal.length) return { jenis: 'jadwal', teks: ringkasDaftar(a.jadwal), rinci: `Jadwal: ${a.jadwal.join(', ')}` };
  if (a.tiket.length) return { jenis: 'tiket', teks: `${a.tiket.length} tiket`, rinci: `Tiket: ${a.tiket.join(', ')}` };
  return { jenis: 'kosong', teks: 'Kosong', rinci: 'Tidak ada jadwal atau tiket hari ini' };
}

export function hitungKinerja(o: {
  anggota: AnggotaRingkas[];
  minggu: DataMinggu;
  mingguIni: boolean;
  deret?: DeretKPI;
  mulai: string;
  akhir: string;
  hariIni: string;
  quiz?: Record<string, QuizAnggota>;
  saring?: string[];
}): RingkasKinerja {
  const tiketPer = new Map<string, HitungTiket>();
  for (const r of o.deret?.tiket ?? []) {
    if (!r.h || !r.t || !tiketDihitung(r.s)) continue;
    const k = kunci(r.h);
    const v = tiketPer.get(k) ?? { ...TANPA_TIKET };
    if (r.t >= o.mulai && r.t <= o.akhir) {
      v.n += 1;
      if (r.s === 'Solved') v.selesai += 1;
    }
    if (tiketTerbuka(r.s)) v.terbuka += 1;
    if (tiketTerlambat(r)) v.telat += 1;
    tiketPer.set(k, v);
  }
  const jadwalTelat = new Map<string, number>();
  for (const j of kelompokJadwal(o.deret)) {
    if (!j.awal.h || !jadwalTerlambat(j, o.hariIni)) continue;
    jadwalTelat.set(kunci(j.awal.h), (jadwalTelat.get(kunci(j.awal.h)) ?? 0) + 1);
  }
  const lapor = new Set(o.minggu.lapor);
  const aktif = new Set(o.minggu.aktif);
  const libur = new Set(o.minggu.libur);
  const saring = o.saring?.length ? new Set(o.saring.map(kunci)) : null;

  const baris = o.anggota
    .filter(a => !saring || saring.has(kunci(a.name)))
    .map((a): BarisKinerja => {
      const t = tiketPer.get(kunci(a.name)) ?? TANPA_TIKET;
      const telatJadwal = jadwalTelat.get(kunci(a.username)) ?? 0;
      const proyek = o.minggu.jadwalPer[a.username] ?? [];
      const hari = o.minggu.hari.map((tgl): HariLapor => {
        const status: HariLapor['status'] = tgl > o.hariIni ? 'nanti'
          : lapor.has(`${a.id}|${tgl}`) ? 'manual'
            : aktif.has(`${a.username}|${tgl}`) ? 'otomatis'
              : akhirPekan(tgl) || libur.has(tgl) ? 'libur' : 'kosong';
        return { tanggal: tgl, label: labelHari(tgl), status };
      });
      return {
        id: a.id, nama: a.name, inisial: inisial(a.name), jadwalMinggu: proyek.length,
        tiket: t.n, tiketSelesai: t.selesai, tiketTerbuka: t.terbuka, terlambatTiket: t.telat, terlambatJadwal: telatJadwal, terlambat: t.telat + telatJadwal,
        lapor: hari, terisi: hari.filter(h => h.status === 'manual' || h.status === 'otomatis').length,
        hariWajib: hari.filter(h => h.status !== 'nanti' && h.status !== 'libur').length,
        quiz: o.quiz?.[a.id] ?? null, tugas: tugasDari(a, proyek, o.mingguIni),
      };
    })
    .sort((x, y) => y.jadwalMinggu - x.jadwalMinggu || y.tiket - x.tiket || x.nama.localeCompare(y.nama, 'id'));

  const skor = baris.map(b => b.quiz?.rata).filter((v): v is number => typeof v === 'number');
  const jumlah = (f: (b: BarisKinerja) => number) => baris.reduce((n, b) => n + f(b), 0);
  return {
    baris,
    total: {
      anggota: baris.length,
      jadwalMinggu: jumlah(b => b.jadwalMinggu),
      tiket: jumlah(b => b.tiket),
      tiketTerbuka: jumlah(b => b.tiketTerbuka),
      terlambat: jumlah(b => b.terlambat),
      laporHariIni: baris.filter(b => b.lapor.some(h => h.tanggal === o.hariIni && (h.status === 'manual' || h.status === 'otomatis'))).length,
      terisi: jumlah(b => b.terisi),
      hariWajib: jumlah(b => b.hariWajib),
      bertugas: baris.filter(b => b.tugas.jenis !== 'kosong').length,
      quizRata: skor.length ? Math.round(skor.reduce((x, y) => x + y, 0) / skor.length) : null,
    },
  };
}

export const seringKosong = (baris: BarisKinerja[], banyak: number) => baris
  .map(b => ({ id: b.id, nama: b.nama, hari: b.lapor.filter(h => h.status === 'kosong').length }))
  .filter(b => b.hari > 0)
  .sort((a, b) => b.hari - a.hari || a.nama.localeCompare(b.nama, 'id'))
  .slice(0, banyak);

export function laporPerHari(baris: BarisKinerja[], minggu: Pick<DataMinggu, 'hari' | 'libur'>, hariIni: string): LaporHarian[] {
  const libur = new Set(minggu.libur);
  return minggu.hari.filter(tgl => !akhirPekan(tgl)).map(tanggal => {
    const keadaan = libur.has(tanggal) ? 'libur' : tanggal > hariIni ? 'nanti' : 'berjalan';
    const hitung = (status: HariLapor['status']) => (keadaan === 'berjalan' ? baris.filter(b => b.lapor.some(h => h.tanggal === tanggal && h.status === status)).length : 0);
    return { tanggal, label: labelHari(tanggal), keadaan, manual: hitung('manual'), otomatis: hitung('otomatis'), kosong: hitung('kosong') };
  });
}
