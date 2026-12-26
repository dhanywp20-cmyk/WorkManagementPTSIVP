import { msSelesai } from '../tiket/tenggat';
import { tanggalLokal } from '../umum/tanggal-lokal';
import type { OrangBawahan } from '../pengguna/atasan';
import type { DataSales } from './data';
import { requestBerjalan } from './berjalan';
import { grupJadwal } from './ringkasan';

export interface BarisTimSales {
  id: string; nama: string;
  jadwal: number; desain: number; tiket: number;
  terlambat: number; selesai: number;
}

export type DataTimSales = Pick<DataSales, 'jadwal' | 'tiket' | 'desain'>;

const samakan = (s: string | null | undefined) => (s ?? '').trim().toLowerCase();

export function pencariPemilik(tim: OrangBawahan[]) {
  const idTim = new Set(tim.map(o => o.id));
  const nama = new Map(tim.filter(o => samakan(o.full_name)).map(o => [samakan(o.full_name), o.id]));
  const akun = new Map(tim.filter(o => samakan(o.username)).map(o => [samakan(o.username), o.id]));
  return (r: { sales_user_id?: string | null; sales_name?: string | null; created_by?: string | null; requester_id?: string | null }): string | null => {
    if (r.sales_user_id && idTim.has(r.sales_user_id)) return r.sales_user_id;
    const lewatNama = nama.get(samakan(r.sales_name)) ?? akun.get(samakan(r.created_by));
    if (lewatNama) return lewatNama;
    return r.requester_id && idTim.has(r.requester_id) ? r.requester_id : null;
  };
}

export function ringkasTimSales(tim: OrangBawahan[], data: DataTimSales, hari: string, sejak: string, kini = Date.now()): BarisTimSales[] {
  const pemilik = pencariPemilik(tim);
  const milik = (id: string): DataTimSales => ({
    jadwal: data.jadwal.filter(r => pemilik(r) === id), tiket: data.tiket.filter(r => pemilik(r) === id), desain: data.desain.filter(r => pemilik(r) === id),
  });
  return tim.map((o): BarisTimSales => {
    const punya = milik(o.id);
    const berjalan = requestBerjalan(punya, hari, kini);
    const jumlah = (jenis: string) => berjalan.filter(b => b.jenis === jenis).length;
    const jadwalSelesai = grupJadwal(punya.jadwal).filter(g => g.keadaan === 'selesai' && (g.akhir ?? '') >= sejak && (g.akhir ?? '') <= hari).length;
    const tiketSelesai = punya.tiket.filter(t => {
      const ms = t.status === 'Solved' ? msSelesai(t) : null;
      return ms !== null && tanggalLokal(new Date(ms)) >= sejak;
    }).length;
    return {
      id: o.id, nama: o.full_name ?? o.username ?? '-', jadwal: jumlah('jadwal'), desain: jumlah('desain'), tiket: jumlah('tiket'),
      terlambat: berjalan.filter(b => b.terlambat).length, selesai: jadwalSelesai + tiketSelesai,
    };
  }).sort((a, b) => b.terlambat - a.terlambat || (b.jadwal + b.desain + b.tiket) - (a.jadwal + a.desain + a.tiket) || a.nama.localeCompare(b.nama));
}
