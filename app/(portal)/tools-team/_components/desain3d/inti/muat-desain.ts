import { instalasiBawaan, terbalikDari } from './perangkat/instalasi';
import { rapikanLED } from './perangkat/produk';
import { keDunia, lensaProyektor } from './proyektor/inti';
import type { Benda } from './tipe';

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

export function rapikanProyektorLama(b: Benda): Benda {
  if (b.jenis !== 'proyektor' || b.instalasi) return b;
  const baru: Benda = { ...b, instalasi: instalasiBawaan(b) };
  if (!terbalikDari(baru)) return baru;
  const tegak = { ...b, instalasi: 'desktop' as const };
  const [ax, ay, az] = keDunia(tegak, lensaProyektor(tegak)), [bx, by, bz] = keDunia(baru, lensaProyektor(baru));
  return { ...baru, x: r6(b.x + ax - bx), z: r6(b.z + az - bz), elev: r6(Math.max(0, b.elev + ay - by)) };
}

export const rapikanMuat = (benda: Benda[]): Benda[] => rapikanLED(benda).map(rapikanProyektorLama);
