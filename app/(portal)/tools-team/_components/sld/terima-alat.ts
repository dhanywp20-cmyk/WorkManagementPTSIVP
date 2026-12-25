import { idBaru, perangkatBaru } from '@/lib/sld/dok';
import { tebakTemplat } from '@/lib/sld/katalog/inti';
import { areaDok, MAKS_PERANGKAT, type Perangkat } from '@/lib/sld/tipe';
import type { BarangKirim } from '../bersama/antar-alat';
import type { KeadaanSLD } from './useKeadaanSLD';

type Kotak = Pick<Perangkat, 'x' | 'y' | 'w' | 'h'>;

const LANGKAH = 6, JARAK = 6, RUANG_LABEL = 14;

export function cariTempat(terisi: Kotak[], w: number, h: number, area: { x: number; y: number; w: number; h: number }): { x: number; y: number } | null {
  const tabrak = (x: number, y: number) => terisi.some(p =>
    x < p.x + p.w + JARAK && x + w + JARAK > p.x && y < p.y + p.h + RUANG_LABEL + JARAK && y + h + RUANG_LABEL + JARAK > p.y);
  for (let y = area.y + 8; y + h + RUANG_LABEL <= area.y + area.h; y += LANGKAH) {
    for (let x = area.x + 8; x + w <= area.x + area.w - 4; x += LANGKAH) if (!tabrak(x, y)) return { x, y };
  }
  return null;
}

export function tambahDariAlat(a: KeadaanSLD, barang: BarangKirim[]): { masuk: number; lewat: number } {
  const area = areaDok(a.dok), terisi: Kotak[] = [...a.dok.perangkat];
  const muat = Math.max(0, MAKS_PERANGKAT - a.dok.perangkat.length);
  const baru = barang.slice(0, muat).map((b, i) => {
    const spek = (b.spek ?? '').trim().slice(0, 120), qty = typeof b.qty === 'number' ? b.qty : Number.parseFloat(b.qty) || 1;
    const p = perangkatBaru(tebakTemplat(`${b.kategori ?? ''} ${b.nama} ${spek}`), 0, 0, {
      id: idBaru('p'), nama: b.nama.trim().slice(0, 80), model: spek, subGambar: spek, qty: Math.max(1, Math.round(qty)), satuan: (b.satuan || 'unit').slice(0, 20),
      ...(b.kategori?.trim() ? { kategori: b.kategori.trim().slice(0, 60) } : {}),
      ...(b.ket?.trim() ? { ket: b.ket.trim().slice(0, 200) } : {}),
    });
    const t = cariTempat(terisi, p.w, p.h, area) ?? { x: area.x + 12 + (i % 5) * 72, y: area.y + 10 + Math.floor(i / 5) * 70 };
    const jadi = { ...p, ...t };
    terisi.push(jadi);
    return jadi;
  });
  if (baru.length) {
    a.setDok(d => ({ ...d, perangkat: [...d.perangkat, ...baru] }));
    setTimeout(() => a.pilihBanyak(baru.map(p => p.id), true), 0);
  }
  return { masuk: baru.length, lewat: barang.length - baru.length };
}
