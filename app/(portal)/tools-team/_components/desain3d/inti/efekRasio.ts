import { bagianPanelRasio, RESOLUSI_PROYEKTOR } from './proyektor';
import type { Benda, RasioProyektor, ResolusiProyektor } from './tipe';

export interface EfekRasio {
  jenis: 'ikut' | 'penuh' | 'pillarbox' | 'letterbox';
  panel: RasioProyektor;
  sinyal: RasioProyektor;
  namaPanel: string | null;
  bagian: { lebar: number; tinggi: number };
  saran: string | null;
}

export function saranResolusi(rasio: RasioProyektor, acuan?: ResolusiProyektor): string | null {
  const x = acuan ? RESOLUSI_PROYEKTOR[acuan]?.x ?? 1920 : 1920;
  const cocok = Object.values(RESOLUSI_PROYEKTOR).filter(r => r.rasio === rasio).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x) || b.x - a.x);
  return cocok[0]?.label ?? null;
}

export function efekRasio(p: Pick<Benda, 'resolusiProyektor' | 'rasioProyektor'>): EfekRasio {
  const sinyal = p.rasioProyektor ?? '16:9', res = p.resolusiProyektor ? RESOLUSI_PROYEKTOR[p.resolusiProyektor] : undefined;
  if (!res) return { jenis: 'ikut', panel: sinyal, sinyal, namaPanel: null, bagian: { lebar: 1, tinggi: 1 }, saran: null };
  const bagian = bagianPanelRasio(res.rasio, sinyal);
  const jenis = bagian.lebar < 0.9999 ? 'pillarbox' : bagian.tinggi < 0.9999 ? 'letterbox' : 'penuh';
  return { jenis, panel: res.rasio, sinyal, namaPanel: res.label, bagian, saran: jenis === 'penuh' ? null : saranResolusi(sinyal, p.resolusiProyektor) };
}
