import type { DeretKPI } from './dasbor';

export interface BlokJadwal {
  id: string; proyek: string; kategori: string; jam: string; tanggal: string;
  dari: number; sampai: number; lajur: number; selesai: boolean;
}
export interface BarisPekan { kunci: string; nama: string; jenis: 'anggota' | 'lain' | 'tanpa-pic'; blok: BlokJadwal[]; lajur: number }
export interface PekanTim {
  hari: string[]; baris: BarisPekan[]; tanpaJadwal: { kunci: string; nama: string }[];
  total: number; selesai: number; tanpaPic: number; kategori: string[];
}
export interface AnggotaPekan { username: string; name: string }

type BarisJadwal = DeretKPI['jadwal'][number];

const HARI_MS = 86_400_000;
const TANPA_PIC = 'tanpa-pic';
const URUTAN_JENIS: Record<BarisPekan['jenis'], number> = { 'tanpa-pic': 0, anggota: 1, lain: 2 };

const keTanggal = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const samakan = (s: string | undefined) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

export function hariPekan(hariIni: string, geser = 0): string[] {
  const ms = Date.parse(`${hariIni}T00:00:00Z`);
  const sejakSenin = (new Date(ms).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => keTanggal(ms + (geser * 7 - sejakSenin + i) * HARI_MS));
}

export function anggotaLingkup<T extends { name: string }>(rows: T[], nama: string[] | undefined): T[] {
  if (!nama?.length) return rows;
  const boleh = new Set(nama.map(samakan));
  return rows.filter(r => boleh.has(samakan(r.name)));
}

function blokBerurutan(baris: BarisJadwal[], hari: string[]): Omit<BlokJadwal, 'lajur'>[] {
  const urut = [...baris].sort((a, b) => a.t.localeCompare(b.t));
  const hasil: Omit<BlokJadwal, 'lajur'>[] = [];
  for (const r of urut) {
    const posisi = hari.indexOf(r.t);
    const akhir = hasil[hasil.length - 1];
    if (akhir && posisi <= akhir.sampai + 1) {
      akhir.sampai = posisi;
      akhir.selesai &&= r.s === 'done';
      continue;
    }
    hasil.push({
      id: r.id ?? '', proyek: r.proyek ?? 'Jadwal', kategori: r.k || 'Lainnya', jam: r.j ?? '', tanggal: r.t,
      dari: posisi, sampai: posisi, selesai: r.s === 'done',
    });
  }
  return hasil;
}

function tataLajur(blok: Omit<BlokJadwal, 'lajur'>[]): { blok: BlokJadwal[]; lajur: number } {
  const ujung: number[] = [];
  const urut = [...blok].sort((a, b) => a.dari - b.dari || a.jam.localeCompare(b.jam) || b.sampai - a.sampai);
  const hasil = urut.map((b): BlokJadwal => {
    const kosong = ujung.findIndex(u => u < b.dari);
    const lajur = kosong < 0 ? ujung.length : kosong;
    ujung[lajur] = b.sampai;
    return { ...b, lajur };
  });
  return { blok: hasil, lajur: Math.max(1, ujung.length) };
}

export function susunPekanTim(deret: DeretKPI | undefined, anggota: AnggotaPekan[], hariIni: string, geser = 0): PekanTim {
  const hari = hariPekan(hariIni, geser);
  const termasuk = (deret?.jadwal ?? []).filter(r => r.s !== 'cancelled' && r.t >= hari[0] && r.t <= hari[6]);
  const tim = new Map(anggota.map(a => [samakan(a.username), a]));

  const orang = new Map<string, { nama: string; jenis: BarisPekan['jenis']; jadwal: Map<string, BarisJadwal[]> }>();
  termasuk.forEach((r, i) => {
    const milik = tim.get(samakan(r.h));
    const kunci = milik ? milik.username : r.pic || r.h || TANPA_PIC;
    const isi = orang.get(kunci) ?? {
      nama: milik?.name ?? r.pic ?? r.h ?? 'Belum di-assign',
      jenis: milik ? 'anggota' : kunci === TANPA_PIC ? 'tanpa-pic' : 'lain', jadwal: new Map<string, BarisJadwal[]>(),
    };
    const satu = r.b ? `b:${r.b}` : `r:${r.id ?? i}`;
    isi.jadwal.set(satu, [...(isi.jadwal.get(satu) ?? []), r]);
    orang.set(kunci, isi);
  });

  const posisiHariIni = hari.indexOf(hariIni);
  const bertugas = (b: BarisPekan) => Number(b.blok.some(x => x.dari <= posisiHariIni && x.sampai >= posisiHariIni));
  const baris = Array.from(orang, ([kunci, o]): BarisPekan => ({
    kunci, nama: o.nama, jenis: o.jenis, ...tataLajur([...o.jadwal.values()].flatMap(b => blokBerurutan(b, hari))),
  })).sort((a, b) => URUTAN_JENIS[a.jenis] - URUTAN_JENIS[b.jenis] || bertugas(b) - bertugas(a) || b.blok.length - a.blok.length || a.nama.localeCompare(b.nama, 'id'));

  const semua = [...orang.values()].flatMap(o => [...o.jadwal.values()]);
  return {
    hari, baris,
    tanpaJadwal: anggota.filter(a => !orang.has(a.username)).map(a => ({ kunci: a.username, nama: a.name })).sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
    total: semua.length, selesai: semua.filter(j => j.every(r => r.s === 'done')).length, tanpaPic: orang.get(TANPA_PIC)?.jadwal.size ?? 0,
    kategori: [...new Set(baris.flatMap(b => b.blok.map(x => x.kategori)))].sort((a, b) => a.localeCompare(b, 'id')),
  };
}

export function barisRingkas(baris: BarisPekan[], maks: number): BarisPekan[] {
  let lajur = 0;
  const batas = baris.findIndex((b, i) => { lajur += b.lajur; return i > 0 && lajur > maks; });
  return batas < 0 ? baris : baris.slice(0, batas);
}
