'use client';
import { Maximize, Printer, Ruler, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type Benda, bulatkanKe, daftarPandang2D, daftarRuang, deteksiTransformasi, diDalam, gambar2D, geserDunia, idBaru, jepitProyektor, kedalamanDari,
  ke2D, ke3D, kepalaTampak, MAKS_PENGGARIS, proyektorPandang, type T2, tampilDi, type Titik, titikMagnetUkur, togglePilih,
} from '../inti';
import { htmlCetakTampak2D, isiTampak2D, opsi2DDari, WARNA_PENGGARIS } from '../ekspor/svgTampak2D';
import type { AlatDesain } from './alat';
import { catatSalinan } from './transformTerakhir';

type Seret = { jenis: 'benda' | 'kanvas'; x0: number; y0: number; dx: number; dy: number; ids: string[]; ox0: number; oy0: number; salin: boolean };
const HURUF_PX = 12, MAGNET_PX = 12, TEPI_PX = 8;

/** Titik terdekat pada ruas a-b dari p. */
function diRuas(p: T2, a: T2, b: T2): T2 {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const k = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return [a[0] + k * dx, a[1] + k * dy];
}
const TOMBOL = 'h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border shadow-sm text-[12.5px] font-bold';

export function Tampak2D({ a }: { a: AlatDesain }) {
  const K = a.K;
  const { mode2D, setMode2D, benda, ruang, setRuang, pilih, pilihLain, setPilih, setPilihLain, setBenda, snap, batas, plafonDi, hanyaLihat, bukaAtur, namaDesain } = K;
  const { alatKanvas, setAlatKanvas, titikUkur, setTitikUkur, sembunyiGolongan, setPesan } = K;
  const tampil = useCallback((b: Benda) => tampilDi(b, sembunyiGolongan), [sembunyiGolongan]);
  const daftarPandang = useMemo(() => daftarPandang2D(ruang, benda, tampil), [ruang, benda, tampil]);
  const pd = daftarPandang.find(x => x.kunci === mode2D) ?? daftarPandang[0], arah = pd.arah;
  const ukurAktif = alatKanvas === 'ukur';
  const wadah = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ s: 0.05, ox: 0, oy: 0 });
  const [seret, setSeret] = useState<Seret | null>(null);
  const [kursor, setKursor] = useState<T2 | null>(null);
  const [lurus, setLurus] = useState(false);
  const o = opsi2DDari(K);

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
    const geser = (b: Benda) => pindah(b, seret.dx, seret.dy, view.s);
    if (seret.salin) return [...benda, ...benda.filter(b => seret.ids.includes(b.id)).map(b => ({ ...geser(b), id: `~${b.id}` }))];
    return benda.map(b => (seret.ids.includes(b.id) ? geser(b) : b));
  }, [benda, seret, pindah, view.s]);
  const t = useMemo(() => gambar2D(pd, ruang, tampilBenda, tampil, pilih), [pd, ruang, tampilBenda, tampil, pilih]);

  const kunciRuang = daftarRuang(ruang).map(k => [k.x0, k.p, k.l, k.t].join()).join('|');
  const pas = useCallback(() => {
    const el = wadah.current; if (!el) return;
    const b = gambar2D(pd, ruang, benda, tampil, pilih).batas, W = el.clientWidth, H = el.clientHeight - 44;
    const s = Math.min(W / (b.u1 - b.u0), H / (b.v1 - b.v0));
    setView({ s, ox: (W - (b.u1 - b.u0) * s) / 2 - b.u0 * s, oy: 44 + (H - (b.v1 - b.v0) * s) / 2 - b.v0 * s });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pd.kunci, kunciRuang]);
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

  const magnet = useMemo(() => {
    if (!ukurAktif) return [];
    const diGambar = new Set(t.bentuk.map(b => b.id));
    return titikMagnetUkur(benda.filter(b => tampil(b) && diGambar.has(b.id)), ruang);
  }, [ukurAktif, benda, ruang, tampil, t]);
  // Tepi benda & ruangan (2D): penggaris menempel ke garis tepi supaya ukuran ke sisi benda presisi.
  const tepi = useMemo(() => {
    if (!ukurAktif) return [] as [T2, T2][];
    const ruas = (pg: T2[]) => pg.map((p, i) => [p, pg[(i + 1) % pg.length]] as [T2, T2]);
    return [...t.bentuk.flatMap(b => ruas(b.poligon)), ...t.ruang.flatMap(k => ruas([[k.u0, k.v0], [k.u1, k.v0], [k.u1, k.v1], [k.u0, k.v1]]))];
  }, [ukurAktif, t]);

  const keMm = (e: React.PointerEvent): T2 => {
    const r = wadah.current!.getBoundingClientRect();
    return [(e.clientX - r.left - view.ox) / view.s, (e.clientY - r.top - view.oy) / view.s];
  };
  /** Titik penggaris: sudut / titik penting (magnet) → tepi benda → bebas presisi 1 mm. Shift = lurus datar / tegak dari titik pertama. */
  const titikUkurDari = (p: T2, lurusKah = lurus): { t: Titik; magnet: boolean } => {
    const lk = daftarRuang(ruang)[0];
    const tengah = arah === 'atas' ? 0 : arah === 'depan' || arah === 'belakang' ? (lk?.l ?? 0) / 2 : (lk ? lk.x0 + lk.p / 2 : 0);
    const dalam = titikUkur ? kedalamanDari(arah, titikUkur) : tengah;
    const awal = titikUkur ? ke2D(arah, titikUkur) : null;
    const kunci = (q: T2): T2 => (lurusKah && awal ? (Math.abs(q[0] - awal[0]) >= Math.abs(q[1] - awal[1]) ? [q[0], awal[1]] : [awal[0], q[1]]) : q);
    const bulat = (q: T2): T2 => [Math.round(q[0]), Math.round(q[1])];
    let terbaik: Titik | null = null, jarak = MAGNET_PX / view.s;
    for (const m of magnet) {
      const q = ke2D(arah, m), j = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (j <= jarak) { jarak = j; terbaik = m; }
    }
    if (terbaik) {
      if (!lurusKah || !awal) return { t: terbaik, magnet: true };
      return { t: ke3D(arah, bulat(kunci(ke2D(arah, terbaik))), dalam), magnet: true };
    }
    let dekat: T2 | null = null; jarak = TEPI_PX / view.s;
    for (const [a, b] of tepi) {
      const q = diRuas(p, a, b), j = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (j <= jarak) { jarak = j; dekat = q; }
    }
    return { t: ke3D(arah, bulat(kunci(dekat ?? p)), dalam), magnet: !!dekat };
  };
  const klikUkur = (p: T2, lurusKah: boolean) => {
    const { t: titik } = titikUkurDari(p, lurusKah);
    if (!titikUkur) { setTitikUkur(titik); return; }
    setTitikUkur(null);
    const [u0, v0] = ke2D(arah, titikUkur), [u1, v1] = ke2D(arah, titik);
    if (Math.hypot(u1 - u0, v1 - v0) < 5) return;
    setRuang(r => ({ ...r, penggaris: [...(r.penggaris ?? []), { id: `u${Date.now().toString(36)}`, a: titikUkur, b: titik }].slice(-MAKS_PENGGARIS) }));
  };

  const kanvas = (e: React.PointerEvent): Seret => ({ jenis: 'kanvas', x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, ids: [], ox0: view.ox, oy0: view.oy, salin: false });
  const turun = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const p = keMm(e);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (ukurAktif) { setSeret(kanvas(e)); return; }
    const kena = [...t.bentuk].reverse().find(b => diDalam(b.poligon, p));
    if (!kena) { setSeret(kanvas(e)); return; }
    const tambah = e.shiftKey || e.ctrlKey || e.metaKey;
    let utama = pilih, lain = pilihLain;
    if (tambah) { const h = togglePilih(pilih, pilihLain, kena.id); utama = h.pilih; lain = h.lain; }
    else if (kena.id !== pilih && !pilihLain.includes(kena.id)) { utama = kena.id; lain = []; }
    setPilih(utama); setPilihLain(lain);
    if (!tambah && utama) bukaAtur.current();
    const semua = [utama, ...lain].filter((x): x is string => !!x);
    const ids = e.altKey ? semua : semua.filter(id => !benda.find(b => b.id === id)?.terkunci);
    if (!hanyaLihat && ids.includes(kena.id)) setSeret({ ...kanvas(e), jenis: 'benda', ids, salin: e.altKey });
  };
  const gerak = (e: React.PointerEvent) => {
    if (ukurAktif) { setKursor(keMm(e)); setLurus(e.shiftKey); }
    if (!seret) return;
    const dx = e.clientX - seret.x0, dy = e.clientY - seret.y0;
    if (seret.jenis === 'benda') { setSeret({ ...seret, dx, dy, salin: seret.salin || e.altKey }); return; }
    if (Math.hypot(dx, dy) > 3 || seret.dx || seret.dy) { setView(v => ({ ...v, ox: seret.ox0 + dx, oy: seret.oy0 + dy })); setSeret({ ...seret, dx, dy }); }
  };
  const salinKe = (ids: string[], dx: number, dy: number, s: number) => {
    const asal = benda.filter(b => ids.includes(b.id));
    const baru = asal.map(b => ({ ...pindah(b, dx, dy, s), id: idBaru(), terkunci: undefined }));
    asal.forEach((b, i) => a.aksi.salinGambar(b.id, baru[i].id));
    catatSalinan(asal, baru, deteksiTransformasi(asal.map((b, i) => [b, { ...baru[i], id: b.id }] as const)));
    setBenda(bs => [...bs, ...baru]); setPilih(baru[0]?.id ?? null); setPilihLain(baru.slice(1).map(b => b.id));
    setPesan(`${baru.length} benda disalin (Alt + seret). Ctrl+D = salin lagi dengan jarak yang sama.`);
  };
  const naik = (e: React.PointerEvent) => {
    if (!seret) return;
    const dx = e.clientX - seret.x0, dy = e.clientY - seret.y0, jauh = Math.hypot(dx, dy);
    const klik = seret.jenis === 'kanvas' && jauh <= 3 && !seret.dx && !seret.dy;
    // Penggaris: titik dipasang saat tombol dilepas tanpa digeser, jadi geser kanvas tidak ikut memasang titik.
    if (ukurAktif && klik) klikUkur(keMm(e), e.shiftKey);
    if (!ukurAktif && klik) { setPilih(null); setPilihLain([]); }
    if (seret.jenis === 'benda' && jauh > 2) {
      const { ids } = seret, s = view.s;
      if (seret.salin || e.altKey) salinKe(ids, dx, dy, s);
      else setBenda(bs => bs.map(b => (ids.includes(b.id) ? pindah(b, dx, dy, s) : b)));
    }
    setSeret(null);
  };

  const cetak = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const daftar = daftarPandang.map(x => ({ t: gambar2D(x, ruang, benda, tampil), kepala: kepalaTampak(x.judul, proyektorPandang(x, ruang, benda, tampil)) }));
    w.document.write(htmlCetakTampak2D(daftar, namaDesain || 'Desain ruang AV', o));
    w.document.close();
  };
  const hapusGaris = (id: string) => setRuang(r => ({ ...r, penggaris: (r.penggaris ?? []).filter(g => g.id !== id) }));
  const keLayar = ([u, v]: T2): T2 => [u * view.s + view.ox, v * view.s + view.oy];

  const dipilih = new Set([pilih, ...pilihLain].filter(Boolean) as string[]);
  const fs = HURUF_PX / view.s;
  const kursorMagnet = ukurAktif && kursor ? titikUkurDari(kursor) : null;
  const pratinjau = titikUkur && kursorMagnet ? [ke2D(arah, titikUkur), ke2D(arah, kursorMagnet.t)] as const : null;
  const [px, py] = pratinjau ? keLayar(pratinjau[1]) : [0, 0];
  const titikMagnet = kursorMagnet?.magnet ? keLayar(ke2D(arah, kursorMagnet.t)) : null;
  const titikBebas = kursorMagnet && !kursorMagnet.magnet ? keLayar(ke2D(arah, kursorMagnet.t)) : null;
  return (
    <div ref={wadah} className="absolute inset-0 z-[25] bg-slate-100 select-none" aria-label="Mode 2D">
      <svg className={`absolute inset-0 w-full h-full ${ukurAktif ? 'cursor-crosshair' : seret?.jenis === 'kanvas' && (seret.dx || seret.dy) ? 'cursor-grabbing' : 'cursor-default'}`}
        onPointerDown={turun} onPointerMove={gerak} onPointerUp={naik} onPointerCancel={() => setSeret(null)} onPointerLeave={() => setKursor(null)}>
        <g transform={`translate(${view.ox} ${view.oy}) scale(${view.s})`}>
          <g dangerouslySetInnerHTML={{ __html: isiTampak2D(t, fs, true, o) }} />
          {t.bentuk.filter(b => dipilih.has(b.id)).map(b => (
            <polygon key={b.id} points={b.poligon.map(p => p.join(',')).join(' ')} fill="none" stroke="#2563eb" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeDasharray="5 3" />
          ))}
          {pratinjau && (
            <line x1={pratinjau[0][0]} y1={pratinjau[0][1]} x2={pratinjau[1][0]} y2={pratinjau[1][1]} stroke={WARNA_PENGGARIS} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeDasharray="6 4" />
          )}
        </g>
        {titikMagnet && <circle cx={titikMagnet[0]} cy={titikMagnet[1]} r={6} fill="none" stroke={WARNA_PENGGARIS} strokeWidth={2} />}
        {titikBebas && <circle cx={titikBebas[0]} cy={titikBebas[1]} r={2.5} fill={WARNA_PENGGARIS} />}
        {pratinjau && (
          <text x={px + 10} y={py - 10} fontSize={13} fontWeight={700} fill={WARNA_PENGGARIS} stroke="#fff" strokeWidth={3} paintOrder="stroke">
            {Math.round(Math.hypot(pratinjau[1][0] - pratinjau[0][0], pratinjau[1][1] - pratinjau[0][1])).toLocaleString('id-ID')} mm
          </text>
        )}
        {ukurAktif && o.penggaris && t.penggaris.map(g => {
          const [x, y] = keLayar([(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2]);
          return (
            <g key={g.id} transform={`translate(${x} ${y + 16})`} className="cursor-pointer" role="button" aria-label="Hapus garis ukur"
              onPointerDown={e => { e.stopPropagation(); if (g.id) hapusGaris(g.id); }}>
              <circle r={8} fill="#fff" stroke={WARNA_PENGGARIS} strokeWidth={1.5} />
              <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke={WARNA_PENGGARIS} strokeWidth={1.8} />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-2 right-2 top-2 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <div className="pointer-events-auto flex rounded-lg bg-white shadow-sm border border-slate-200 p-0.5" role="radiogroup" aria-label="Arah tampak 2D">
          {daftarPandang.map(x => (
            <button key={x.kunci} type="button" role="radio" aria-checked={pd.kunci === x.kunci} onClick={() => setMode2D(x.kunci)} title={x.judul}
              className={`h-7 px-2.5 rounded-md text-[12.5px] font-bold whitespace-nowrap ${pd.kunci === x.kunci ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{x.label}</button>
          ))}
        </div>
        <div className="pointer-events-auto ml-auto flex gap-1">
          <button type="button" aria-pressed={ukurAktif} title="Penggaris (M) - klik 2 titik, menempel ke sudut benda, lensa & tepi gambar"
            onClick={() => { setTitikUkur(null); if (ukurAktif) setAlatKanvas('pilih'); else { setPilih(null); setPilihLain([]); setAlatKanvas('ukur'); } }}
            className={`${TOMBOL} ${ukurAktif ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}><Ruler size={15} /> Penggaris</button>
          <button type="button" onClick={pas} title="Pas ke layar" className={`${TOMBOL} bg-white border-slate-200 text-slate-700 hover:bg-slate-50`}><Maximize size={15} /> Pas</button>
          <button type="button" onClick={cetak} title={`Cetak ${daftarPandang.map(x => x.label.toLowerCase()).join(', ')} - A4 landscape`}
            className={`${TOMBOL} bg-white border-slate-200 text-slate-700 hover:bg-slate-50`}><Printer size={15} /> Cetak {daftarPandang.length} gambar</button>
          <button type="button" onClick={() => setMode2D(null)} title="Kembali ke 3D" className={`${TOMBOL} border-slate-900 bg-slate-900 text-white hover:bg-slate-800`}><X size={15} /> 3D</button>
        </div>
      </div>
      <p className="pointer-events-none absolute left-2 bottom-2 rounded-md bg-white/90 px-2 py-1 text-[11.5px] text-slate-600 shadow-sm">
        {ukurAktif
          ? 'Penggaris: klik titik awal & akhir (menempel ke sudut & tepi benda, lensa, tepi gambar; selain itu presisi 1 mm) · Shift = lurus datar / tegak · seret = geser kanvas · × = hapus garis · Esc / M = selesai'
          : 'Klik pilih · seret = geser · Alt + seret = salin · Ctrl+D = ulangi geser / putar / skala / salin terakhir · Ctrl+C / V · M = penggaris · roda = zoom'}
      </p>
    </div>
  );
}
