import type { DeretKPI } from './dasbor';
import { kelompokJadwal, pekerjaanTerlambat, type RingkasTerlambat } from './terlambat';
import { hitungWaktuTiket } from './waktu-tiket';
import { tiketTerbuka } from '../tiket/tenggat';

export interface JadwalBerikut { id: string; proyek: string; tanggal: string }

export interface RingkasanSaya {
  tiketTerbuka: number;
  tiketSelesai: number;
  medianJam: number | null;
  terlambat: RingkasTerlambat;
  jadwalPekan: number;
  berikut: JadwalBerikut | null;
}

const samakan = (s: string | undefined) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

const tambahHari = (tgl: string, n: number) => new Date(Date.parse(`${tgl}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function ringkasanSaya(deret: DeretKPI | undefined, saya: { username: string; nama: string }, mulai: string, akhir: string, hariIni: string): RingkasanSaya {
  const milik: DeretKPI = {
    tiket: (deret?.tiket ?? []).filter(t => samakan(t.h) === samakan(saya.nama)),
    jadwal: (deret?.jadwal ?? []).filter(j => samakan(j.h) === samakan(saya.username)),
  };
  const waktu = hitungWaktuTiket(milik, mulai, akhir, hariIni);
  const batas = tambahHari(hariIni, 7);
  const mendatang = kelompokJadwal(milik)
    .flatMap(j => { const hari = j.baris.find(r => r.t >= hariIni && r.s !== 'done'); return hari ? [hari] : []; })
    .sort((a, b) => a.t.localeCompare(b.t));
  const berikut = mendatang[0];
  return {
    tiketTerbuka: milik.tiket.filter(t => tiketTerbuka(t.s)).length,
    tiketSelesai: waktu.selesai,
    medianJam: waktu.median,
    terlambat: pekerjaanTerlambat(milik, hariIni),
    jadwalPekan: mendatang.filter(j => j.t <= batas).length,
    berikut: berikut ? { id: berikut.id ?? '', proyek: berikut.proyek ?? 'Jadwal', tanggal: berikut.t } : null,
  };
}
