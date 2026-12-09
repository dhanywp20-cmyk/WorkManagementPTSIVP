'use client';
import { Maximize, Printer, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARAH_TAMPAK, type ArahTampak, type Benda, bulatkanKe, diDalam, geserDunia, jepitProyektor, kepalaTampak, tampak2D, togglePilih } from '../inti';
import { htmlCetakTampak2D, isiTampak2D } from '../ekspor/svgTampak2D';
import type { AlatDesain } from './alat';

type Seret = { jenis: 'benda' | 'kanvas'; x0: number; y0: number; dx: number; dy: number; ids: string[]; ox0: number; oy0: number };
const HURUF_PX = 12;

/**
 * Mode 2D seperti Illustrator: tampak atas / depan / belakang / samping, digambar dari desain 3D yang sama.
 * Klik = pilih (Shift / Ctrl = tambah), seret benda = geser di bidang tampak, seret area kosong = geser kanvas,
 * roda mouse = zoom. Ctrl+D (duplikat & ulangi jarak) dan Delete tetap jalan karena memakai pilihan yang sama.
 */
export function Tampak2D({ a }: { a: AlatDesain }) {
  const { mode2D, setMode2D, benda, ruang, pilih, pilihLain, setPilih, setPilihLain, setBenda, snap, batas, plafonDi, hanyaLihat, bukaAtur, namaDesain } = a.K;
  const arah: ArahTampak = mode2D ?? 'atas';
  const wadah = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ s: 0.05, ox: 0, oy: 0 });
  const [seret, setSeret] = useState<Seret | null>(null);

  const pindah = useCallback((b: Benda, dxPx: number, dyPx: number, s: number): Benda => {
    let { dx, dy, dz } = geserDunia(arah, dxPx / s, dyPx / s);
    if (snap.aktif) { dx = bulatkanKe(dx, snap.langkah); dy = bulatkanKe(dy, snap.langkah); dz = bulatkanKe(dz, snap.langkah); }
    const r = (v: number) => Math.round(v * 1000) / 1000;
    if (b.jenis === 'proyektor') {
      const j = jepitProyektor({ ...b, x: b.x + dx, z: b.z + dz, elev: b.elev + dy }, batas.x, batas.z, plafonDi(Math.min(batas.x, Math.max(0, b.x + dx))));
      return { ...b, x: r(j.x), z: r(j.z), elev: r(j.elev) };
    }
    const x = r(Math.min(batas.x, Math.max(0, b.x + dx))), z = r(Math.min(batas.z, Math.max(0, b.z + dz)));
    return { ...b, x, z, elev: r(Math.min(Math.max(0, plafonDi(x) - b.h), Math.max(0, b.elev + dy))) };
  }, [arah, snap, batas, plafonDi]);

  const tampilBenda = useMemo(() => {
    if (seret?.jenis !== 'benda' || (!seret.dx && !seret.dy)) return benda;
    return benda.map(b => (seret.ids.includes(b.id) ? pindah(b, seret.dx, seret.dy, view.s) : b));
  }, [benda, seret, pindah, view.s]);
  const t = useMemo(() => tampak2D(arah, ruang, tampilBenda), [arah, ruang, tampilBenda]);

  const pas = useCallback(() => {
    const el = wadah.current; if (!el) return;
    const b = tampak2D(arah, ruang, benda).batas, W = el.clientWidth, H = el.clientHeight - 44;
    const s = Math.min(W / (b.u1 - b.u0), H / (b.v1 - b.v0));
    setView({ s, ox: (W - (b.u1 - b.u0) * s) / 2 - b.u0 * s, oy: 44 + (H - (b.v1 - b.v0) * s) / 2 - b.v0 * s });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arah, ruang]);
  useEffect(() => { pas(); }, [pas]);

  useEffect(() => {
    const el = wadah.current; if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, f = Math.exp(-e.deltaY * 0.0015);
      setView(v => { const s = Math.min(5, Math.max(0.002, v.s * f)), k = s / v.s; return { s, ox: px - (px - v.ox) * k, oy: py - (py - v.oy) * k }; });
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, []);

  const keDuniaMm = (e: React.PointerEvent): [number, number] => {
    const r = wadah.current!.getBoundingClientRect();
    return [(e.clientX - r.left - view.ox) / view.s, (e.clientY - r.top - view.oy) / view.s];
  };
  const turun = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const p = keDuniaMm(e);
    const kena = [...t.bentuk].reverse().find(b => diDalam(b.poligon, p));
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (!kena) { setSeret({ jenis: 'kanvas', x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, ids: [], ox0: view.ox, oy0: view.oy }); return; }
    const tambah = e.shiftKey || e.ctrlKey || e.metaKey;
    let utama = pilih, lain = pilihLain;
    if (tambah) { const h = togglePilih(pilih, pilihLain, kena.id); utama = h.pilih; lain = h.lain; }
    else if (kena.id !== pilih && !pilihLain.includes(kena.id)) { utama = kena.id; lain = []; }
    setPilih(utama); setPilihLain(lain);
    if (!tambah && utama) bukaAtur.current();
    const ids = [utama, ...lain].filter((x): x is string => !!x).filter(id => !benda.find(b => b.id === id)?.terkunci);
    if (!hanyaLihat && ids.includes(kena.id)) setSeret({ jenis: 'benda', x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, ids, ox0: view.ox, oy0: view.oy });
  };
  const gerak = (e: React.PointerEvent) => {
    if (!seret) return;
    const dx = e.clientX - seret.x0, dy = e.clientY - seret.y0;
    if (seret.jenis === 'kanvas') setView(v => ({ ...v, ox: seret.ox0 + dx, oy: seret.oy0 + dy }));
    else setSeret({ ...seret, dx, dy });
  };
  const naik = () => {
    if (!seret) return;
    if (seret.jenis === 'kanvas' && Math.hypot(seret.dx, seret.dy) < 1 && view.ox === seret.ox0 && view.oy === seret.oy0) { setPilih(null); setPilihLain([]); }
    if (seret.jenis === 'benda' && Math.hypot(seret.dx, seret.dy) > 2) {
      const { ids, dx, dy } = seret, s = view.s;
      setBenda(bs => bs.map(b => (ids.includes(b.id) ? pindah(b, dx, dy, s) : b)));
    }
    setSeret(null);
  };

  const cetak = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(htmlCetakTampak2D(tampak2D(arah, ruang, benda), kepalaTampak(arah, benda), namaDesain || 'Desain ruang AV'));
    w.document.close();
  };

  const dipilih = new Set([pilih, ...pilihLain].filter(Boolean) as string[]);
  const fs = HURUF_PX / view.s;
  return (
    <div ref={wadah} className="absolute inset-0 z-[25] bg-slate-100 select-none" aria-label="Mode 2D">
      <svg className={`absolute inset-0 w-full h-full ${seret?.jenis === 'kanvas' ? 'cursor-grabbing' : 'cursor-default'}`}
        onPointerDown={turun} onPointerMove={gerak} onPointerUp={naik} onPointerCancel={() => setSeret(null)}>
        <g transform={`translate(${view.ox} ${view.oy}) scale(${view.s})`}>
          <g dangerouslySetInnerHTML={{ __html: isiTampak2D(t, fs, true) }} />
          {t.bentuk.filter(b => dipilih.has(b.id)).map(b => (
            <polygon key={b.id} points={b.poligon.map(p => p.join(',')).join(' ')} fill="none" stroke="#2563eb" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeDasharray="5 3" />
          ))}
        </g>
      </svg>
      <div className="absolute left-2 right-2 top-2 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <div className="pointer-events-auto flex rounded-lg bg-white shadow-sm border border-slate-200 p-0.5" role="radiogroup" aria-label="Arah tampak 2D">
          {ARAH_TAMPAK.map(x => (
            <button key={x.v} type="button" role="radio" aria-checked={arah === x.v} onClick={() => setMode2D(x.v)}
              className={`h-7 px-2.5 rounded-md text-[12.5px] font-bold ${arah === x.v ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{x.l}</button>
          ))}
        </div>
        <div className="pointer-events-auto ml-auto flex gap-1">
          <button type="button" onClick={pas} title="Pas ke layar" className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 shadow-sm text-[12.5px] font-bold text-slate-700 hover:bg-slate-50"><Maximize size={15} /> Pas</button>
          <button type="button" onClick={cetak} title="Cetak tampak ini (A4 landscape, ringkas)" className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 shadow-sm text-[12.5px] font-bold text-slate-700 hover:bg-slate-50"><Printer size={15} /> Cetak</button>
          <button type="button" onClick={() => setMode2D(null)} title="Kembali ke 3D" className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white shadow-sm text-[12.5px] font-bold hover:bg-slate-800"><X size={15} /> 3D</button>
        </div>
      </div>
      <p className="pointer-events-none absolute left-2 bottom-2 rounded-md bg-white/90 px-2 py-1 text-[11.5px] text-slate-600 shadow-sm">
        Klik pilih · seret benda = geser · seret area kosong = geser kanvas · roda mouse = zoom · Ctrl+D = duplikat ke samping, ulangi jarak yang sama
      </p>
    </div>
  );
}
