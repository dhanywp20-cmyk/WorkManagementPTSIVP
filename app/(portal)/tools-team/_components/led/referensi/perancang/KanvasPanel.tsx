'use client';
import { useRef, useState } from 'react';
import { LEBAR_PANEL, lebarPort, nomorLan, svgPort, tinggiPanel, tinggiPort } from '@/lib/av/led/panel-rancangan';
import type { Perancang } from './usePerancang';

const LANGKAH = 2, MAGNET = 5;

export function tombolPanel(a: Perancang, e: React.KeyboardEvent) {
  if ((e.target as HTMLElement).closest('input, select, textarea')) return;
  const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey, n = e.shiftKey ? 10 : 2;
  const panah: Record<string, [number, number]> = { arrowleft: [-n, 0], arrowright: [n, 0], arrowup: [0, -n], arrowdown: [0, n] };
  const aksi = panah[k] && a.pilihan.size ? () => a.pindah(...panah[k])
    : k === 'delete' || k === 'backspace' ? a.hapus
      : ctrl && k === 'a' ? a.pilihSemua
        : ctrl && k === 'd' ? a.salin
          : ctrl && k === 'z' ? (e.shiftKey ? a.redo : a.undo)
            : ctrl && k === 'y' ? a.redo : null;
  if (!aksi) return;
  e.preventDefault(); e.stopPropagation(); aksi();
}

export function KanvasPanel({ a }: { a: Perancang }) {
  const { panel, pilihan, tumpuk } = a;
  const H = tinggiPanel(panel.rak);
  const svg = useRef<SVGSVGElement>(null);
  const mulai = useRef<{ x: number; y: number; i: number; bergerak: boolean; dx: number; dy: number } | null>(null);
  const [garis, setGaris] = useState<number | null>(null);

  const titik = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 };
  };
  const tekan = (e: React.PointerEvent, i: number) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    svg.current?.focus({ preventScroll: true });
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      const baru = new Set(pilihan);
      if (!baru.delete(i)) baru.add(i);
      a.setPilihan(baru);
      return;
    }
    if (!pilihan.has(i)) a.setPilihan(new Set([i]));
    const t = titik(e);
    mulai.current = { x: t.x, y: t.y, i, bergerak: false, dx: 0, dy: 0 };
    svg.current?.setPointerCapture(e.pointerId);
  };
  const asal = useRef<{ x: number; y: number } | null>(null);
  const gerak = (e: React.PointerEvent) => {
    const m = mulai.current;
    if (!m) return;
    const t = titik(e);
    let dx = Math.round((t.x - m.x) / LANGKAH) * LANGKAH, dy = Math.round((t.y - m.y) / LANGKAH) * LANGKAH;
    if (!m.bergerak && Math.hypot(dx, dy) < 3) return;
    if (!m.bergerak) { m.bergerak = true; asal.current = { x: panel.port[m.i].x, y: panel.port[m.i].y }; }
    const y = asal.current!.y + dy;
    const dekat = panel.port.filter((_, i) => !pilihan.has(i)).map(q => q.y).sort((p, q) => Math.abs(p - y) - Math.abs(q - y))[0];
    const lekat = dekat !== undefined && Math.abs(dekat - y) <= MAGNET;
    if (lekat) dy = dekat - asal.current!.y;
    if (Math.abs(t.x - m.x) < 2) dx = 0;
    setGaris(lekat ? dekat + 10 : null);
    m.dx = dx; m.dy = dy;
    a.pindah(dx, dy, false);
  };
  const lepas = (batal: boolean) => {
    const m = mulai.current;
    mulai.current = null; setGaris(null);
    if (!m?.bergerak) return;
    if (batal) a.batalGeser(); else a.pindah(m.dx, m.dy);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-2">
      <svg ref={svg} viewBox={`-2 -2 ${LEBAR_PANEL + 4} ${H + 4}`} tabIndex={0} role="application" aria-label="Kanvas panel belakang"
        onPointerDown={() => a.setPilihan(new Set())} onPointerMove={gerak} onPointerUp={() => lepas(false)} onPointerCancel={() => lepas(true)}
        className="block w-full min-w-[640px] select-none rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-blue-400">
        <rect x={0} y={0} width={LEBAR_PANEL} height={H} rx={6} fill="#334155" stroke="#0f172a" strokeWidth={1.5} />
        {garis !== null && <line x1={4} x2={LEBAR_PANEL - 4} y1={garis} y2={garis} stroke="#38bdf8" strokeWidth={0.8} strokeDasharray="4 3" />}
        {panel.port.map((q, i) => {
          const w = lebarPort(q), h = tinggiPort(q), atas = q.label && q.j !== 'teks' ? 11 : 4, tanda = pilihan.has(i) ? '#38bdf8' : tumpuk.has(i) ? '#f43f5e' : null;
          return (
            <g key={i} onPointerDown={e => tekan(e, i)} className="cursor-move touch-none" data-port={i}>
              <rect x={q.x - 4} y={q.y - atas} width={w + 8} height={h + atas + 4} rx={3} fill={tanda ?? '#000'} fillOpacity={tanda ? 0.22 : 0} stroke={tanda ?? 'none'} strokeWidth={1.2} />
              <g dangerouslySetInnerHTML={{ __html: svgPort(q, nomorLan(panel, i), null) }} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
