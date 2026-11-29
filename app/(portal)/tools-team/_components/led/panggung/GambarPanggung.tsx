'use client';
import { type Panggung, VB_W } from './geometri';
import { isiPanggung, type OpsiGambar } from './svgPanggung';

export type { KontenPanggung, OpsiGambar } from './svgPanggung';

export function GambarPanggung({ p, o, id, diagonal, multi }: { p: Panggung; o: OpsiGambar; id: string; diagonal: string; multi: boolean }) {
  return (
    <svg viewBox={`0 0 ${VB_W} ${Math.round(p.vbH * 10) / 10}`} className="absolute inset-0 w-full h-full" role="img" aria-label="Gambar dinding dan layar LED"
      dangerouslySetInnerHTML={{ __html: isiPanggung(p, o, id, diagonal, multi) }} />
  );
}
