import type { DeretKPI, QuizAnggota } from './kpi-dasbor';

export type StatusHarian = 'manual' | 'otomatis' | 'kosong';

export interface AnggotaRingkas {
  id: string;
  username: string;
  name: string;
  jadwal: string[];
  tiket: string[];
  jadwalMinggu: number;
  riwayat: StatusHarian[];
}

export interface HariLapor { tanggal: string; label: string; status: StatusHarian | 'libur' }

export interface BarisKinerja {
  id: string;
  nama: string;
  inisial: string;
  jadwalMinggu: number;
  tiket: number;
  tiketSelesai: number;
  terlambatTiket: number;
  terlambatJadwal: number;
  terlambat: number;
  lapor: HariLapor[];
  terisi: number;
  quiz: QuizAnggota | null;
  hariIni: { jenis: 'jadwal' | 'tiket' | 'kosong'; teks: string; rinci: string };
}

export interface RingkasKinerja {
  baris: BarisKinerja[];
  total: {
    anggota: number; jadwalMinggu: number; tiket: number; terlambat: number;
    laporHariIni: number; bertugas: number; quizRata: number | null;
  };
}

export const BATAS_LULUS_QUIZ = 75;
export const BATAS_TERLAMBAT = 3;
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const kunci = (s: string | undefined) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const keUtc = (s: string) => new Date(`${s}T00:00:00Z`);

export const labelHari = (tgl: string) => `${HARI[keUtc(tgl).getUTCDay()]} ${keUtc(tgl).getUTCDate()}`;
export const akhirPekan = (tgl: string) => [0, 6].includes(keUtc(tgl).getUTCDay());

export function inisial(nama: string): string {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  if (!kata.length) return '?';
  return (kata.length === 1 ? kata[0].slice(0, 2) : kata[0][0] + kata[1][0]).toUpperCase();
}

function tugasHariIni(a: AnggotaRingkas): BarisKinerja['hariIni'] {
  if (a.jadwal.length) {
    return { jenis: 'jadwal', teks: a.jadwal[0] + (a.jadwal.length > 1 ? ` +${a.jadwal.length - 1}` : ''), rinci: `Jadwal: ${a.jadwal.join(', ')}` };
  }
  if (a.tiket.length) return { jenis: 'tiket', teks: `${a.tiket.length} tiket`, rinci: `Tiket: ${a.tiket.join(', ')}` };
  return { jenis: 'kosong', teks: 'Kosong', rinci: 'Tidak ada jadwal atau tiket hari ini' };
}

export function hitungKinerja(o: {
  anggota: AnggotaRingkas[];
  hari: string[];
  deret?: DeretKPI;
  mulai: string;
  akhir: string;
  hariIni: string;
  quiz?: Record<string, QuizAnggota>;
  saring?: string[];
}): RingkasKinerja {
  const tiketPer = new Map<string, { n: number; selesai: number; telat: number }>();
  for (const r of o.deret?.tiket ?? []) {
    if (!r.h || !r.t || r.t < o.mulai || r.t > o.akhir || r.s === 'Cancelled') continue;
    const k = kunci(r.h);
    const v = tiketPer.get(k) ?? { n: 0, selesai: 0, telat: 0 };
    v.n += 1;
    if (r.s === 'Solved') v.selesai += 1;
    if (r.s === 'Overdue') v.telat += 1;
    tiketPer.set(k, v);
  }
  const jadwalTelat = new Map<string, number>();
  for (const r of o.deret?.jadwal ?? []) {
    if (!r.h || !r.t || r.t < o.mulai || r.t > o.akhir || r.s === 'cancelled' || r.s === 'done' || r.t >= o.hariIni) continue;
    jadwalTelat.set(kunci(r.h), (jadwalTelat.get(kunci(r.h)) ?? 0) + 1);
  }
  const saring = o.saring?.length ? new Set(o.saring.map(kunci)) : null;

  const baris = o.anggota
    .filter(a => !saring || saring.has(kunci(a.name)))
    .map((a): BarisKinerja => {
      const t = tiketPer.get(kunci(a.name)) ?? { n: 0, selesai: 0, telat: 0 };
      const telatJadwal = jadwalTelat.get(kunci(a.username)) ?? 0;
      const lapor = o.hari.map((tgl, i): HariLapor => {
        const s = a.riwayat[i] ?? 'kosong';
        return { tanggal: tgl, label: labelHari(tgl), status: s === 'kosong' && akhirPekan(tgl) ? 'libur' : s };
      });
      return {
        id: a.id, nama: a.name, inisial: inisial(a.name), jadwalMinggu: a.jadwalMinggu,
        tiket: t.n, tiketSelesai: t.selesai, terlambatTiket: t.telat, terlambatJadwal: telatJadwal, terlambat: t.telat + telatJadwal,
        lapor, terisi: lapor.filter(h => h.status === 'manual' || h.status === 'otomatis').length,
        quiz: o.quiz?.[a.id] ?? null, hariIni: tugasHariIni(a),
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
      terlambat: jumlah(b => b.terlambat),
      laporHariIni: baris.filter(b => ['manual', 'otomatis'].includes(b.lapor[b.lapor.length - 1]?.status ?? '')).length,
      bertugas: baris.filter(b => b.hariIni.jenis !== 'kosong').length,
      quizRata: skor.length ? Math.round(skor.reduce((x, y) => x + y, 0) / skor.length) : null,
    },
  };
}
