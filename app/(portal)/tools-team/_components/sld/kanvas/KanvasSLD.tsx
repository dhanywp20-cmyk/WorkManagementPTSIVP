'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { hurufPerangkat, jalurDari } from '@/lib/sld/gambar/geometri';
import { jalurBulat, isiLembar1 } from '@/lib/sld/gambar/lembar-1';
import { type Format, formatDari } from '@/lib/sld/pilih';
import { WATERMARK_BAWAAN } from '@/lib/sld/gambar/lembar-umum';
import { kotakTeks } from '@/lib/sld/gambar/teks-bebas';
import { halamanDok, MAKS_PERANGKAT, type Perangkat, type TeksBebas, type Titik } from '@/lib/sld/tipe';
import { EditorKabelBaru } from '../properti/EditorKabelBaru';
import { PanahCepat } from './PanahCepat';
import { PeganganPerangkat } from './PeganganPerangkat';
import { PeganganGarisBebas } from './LapisGarisBebas';
import { areaLabel, BIRU, GridKanvas, PetunjukAlat, snap, useSpasi, useZoomRoda } from './KanvasBantu';
import type { KeadaanSLD } from '../useKeadaanSLD';
import { AreaSentuh } from './AreaSentuh';
import { PeganganKabel } from './PeganganKabel';
import { SorotTerpilih } from './SorotTerpilih';
import { PeganganZona } from './PeganganZona';
import { PratinjauSeret } from './PratinjauSeret';
import { LapisGambarKabel } from './LapisGambarKabel';
import { useSeretKanvas } from './useSeretKanvas';
import { useGambarKabel } from './useGambarKabel';
import { useJatuhFoto } from './useJatuhFoto';

export function KanvasSLD({ a, zoom, penuh = false, simple = false, onZoom, grid = false, jepret: pakaiJepret = true }: {
  a: KeadaanSLD; zoom: number; penuh?: boolean; simple?: boolean; onZoom?: (f: (z: number) => number) => void; grid?: boolean; jepret?: boolean;
}) {
  const wadahRef = useRef<HTMLDivElement>(null);
  const [ukuran, setUkuran] = useState({ w: 960, h: 540 });
  useEffect(() => {
    const el = wadahRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setUkuran({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useZoomRoda(wadahRef, onZoom);
  const spasi = useSpasi();
  const svgRef = useRef<SVGSVGElement>(null);
  const { dok, geo, pilih, alat, setAlat } = a;
  const efektif = spasi ? 'geser' : alat;
  const bisaEdit = efektif === 'pilih';
  const kurObj = efektif === 'hapus' ? 'pointer' : efektif === 'format' ? 'copy' : 'move';
  const [sumber, setSumber] = useState<Format | null>(null);
  const [alatLalu, setAlatLalu] = useState(alat);
  if (alatLalu !== alat) { setAlatLalu(alat); setSumber(alat === 'format' && pilih ? formatDari(dok, pilih.id) : null); }
  const pakaiFormat = (id: string) => {
    if (!sumber) { setSumber(formatDari(dok, id)); return; }
    a.terapkanFormatKe(sumber, id);
  };
  const jenisId = (id: string) => (dok.perangkat.some(p => p.id === id) ? 'p' : dok.teks.some(t => t.id === id) ? 't' : dok.garisBebas?.some(g => g.id === id) ? 'g' : 'z');
  const H = halamanDok(dok);
  const lebarPas = Math.max(320, Math.min(ukuran.w - 16, ((ukuran.h - 16) * H.w) / H.h));
  const area = (p: Perangkat) => areaLabel(p, hurufPerangkat(p, dok));
  const logo = a.logo ?? WATERMARK_BAWAAN;
  const isi = useMemo(() => isiLembar1(dok, { watermark: logo, simple }, geo), [dok, geo, logo, simple]);

  const titik = (e: { clientX: number; clientY: number }): Titik => {
    const s = svgRef.current, m = s?.getScreenCTM();
    if (!s || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const tangkap = (e: React.PointerEvent) => { try { svgRef.current?.setPointerCapture(e.pointerId); } catch {  } };
  const perangkatDi = (t: Titik) => [...dok.perangkat].reverse().find(p => {
    const b = area(p);
    return t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h;
  });
  const { seret, setSeret, panduan, setPanduan, mulaiObjek, gerak, lepas } = useSeretKanvas({ efektif, a, jenisId, pakaiFormat, bisaEdit, tangkap, titik, dok, wadahRef, pakaiJepret, perangkatDi, setAlat });
  const { gambar, kursor, setKursor, modeGambar, gambarAktif, asalGambar, klikGambar, keTujuan, pratinjau } = useGambarKabel({ alat, spasi, setAlat, dok, titik, perangkatDi, a });
  const { seretFoto, setSeretFoto, galatFoto, jatuhkan } = useJatuhFoto({ perangkatDi, titik, pilih, dok, a });

  const pDipilih = pilih?.jenis === 'p' ? dok.perangkat.find(p => p.id === pilih.id) : undefined;
  const kDipilih = pilih?.jenis === 'k' ? geo.find(g => g.id === pilih.id) : undefined;
  const tDipilih = pilih?.jenis === 't' ? dok.teks.find(t => t.id === pilih.id) : undefined;
  const zDipilih = pilih?.jenis === 'z' ? dok.zona?.find(z => z.id === pilih.id) : undefined;
  const gDipilih = pilih?.jenis === 'g' ? dok.garisBebas?.find(g => g.id === pilih.id) : undefined;
  const putarTeks = (t: TeksBebas) => { const k = kotakTeks(t); return t.putar ? `rotate(${t.putar} ${k.x + k.w / 2} ${k.y + k.h / 2})` : undefined; };
  const asal = seret?.mode === 'sambung' ? dok.perangkat.find(p => p.id === seret.dari) : undefined;
  const jalurDipilih = kDipilih && bisaEdit ? kDipilih.garis[0].titik : null;
  const simpanJalur = (id: string, baru: Titik[] | null) => { if (baru) a.ubahKabel(id, { tengah: undefined, jalur: jalurDari(baru) }); };

  return (
    <div className={`relative rounded-xl border bg-slate-200/70 ${penuh ? 'h-full' : 'aspect-video'} ${seretFoto ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'}`}
      style={{ colorScheme: 'light' }} onDragOver={e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setSeretFoto(true); } }}
      onDragLeave={() => setSeretFoto(false)} onDrop={e => void jatuhkan(e)}>
      {galatFoto && <p role="alert" className="absolute top-2 left-2 z-10 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-[12px] text-rose-800">{galatFoto}</p>}
      <EditorKabelBaru a={a} />
      <div ref={wadahRef} className="absolute inset-0 overflow-auto">
      <div className="min-h-full min-w-full grid place-items-center p-2">
      <svg ref={svgRef} viewBox={`0 0 ${H.w} ${H.h}`}
        style={{ width: lebarPas * zoom, height: (lebarPas * zoom * H.h) / H.w, display: 'block', background: '#fff', userSelect: 'none', WebkitUserSelect: 'none', boxShadow: '0 1px 6px rgba(15,23,42,.18)' }}
        onPointerMove={gerak} onPointerUp={lepas} onPointerCancel={() => { setSeret(null); setPanduan([]); }} role="img" aria-label="Kanvas Single Line Diagram">
        <rect width={H.w} height={H.h} fill="#fff" onDoubleClick={e => a.tambahTeks(titik(e))}
          onPointerDown={e => { if (!bisaEdit) return; tangkap(e); const t = titik(e); setSeret({ mode: 'kotak', dari: t, ke: t }); }} />
        {grid && <GridKanvas w={H.w} h={H.h} />}
        <g pointerEvents="none" dangerouslySetInnerHTML={{ __html: isi }} />
        <AreaSentuh
          geo={geo} efektif={efektif} a={a} pakaiFormat={pakaiFormat} bisaEdit={bisaEdit} dok={dok} kurObj={kurObj}
          mulaiObjek={mulaiObjek} area={area} putarTeks={putarTeks}
        />
        {gDipilih && <PeganganGarisBebas g={gDipilih} edit={bisaEdit} onUjung={(e, u) => { e.stopPropagation(); tangkap(e); setSeret({ mode: 'ujungGaris', id: gDipilih.id, ujung: u }); }} />}
        {tDipilih && (() => {
          const k = kotakTeks(tDipilih);
          return <rect x={k.x - 0.8} y={k.y - 0.8} width={k.w + 1.6} height={k.h + 1.6} fill="none" stroke={BIRU} strokeWidth={0.35} strokeDasharray="1.2 0.8"
            transform={putarTeks(tDipilih)} pointerEvents="none" />;
        })()}
        {kDipilih && kDipilih.garis.map((gr, i) => (
          <path key={i} d={jalurBulat(gr.titik)} fill="none" stroke={BIRU} strokeOpacity={0.35} strokeWidth={1.8} pointerEvents="none" />
        ))}
        {jalurDipilih && kDipilih && (
          <PeganganKabel
            jalurDipilih={jalurDipilih} tangkap={tangkap} setSeret={setSeret} kDipilih={kDipilih}
            simpanJalur={simpanJalur} titik={titik}
          />
        )}
        {pDipilih && bisaEdit && !pDipilih.kunci && <PeganganPerangkat p={pDipilih} b={area(pDipilih)} putar={seret?.mode === 'putar'} mulai={(e, m) => {
          const q = pDipilih; e.stopPropagation(); tangkap(e);
          setSeret(m === 'ukur' ? { mode: 'ukur', id: q.id, x0: q.x, y0: q.y } : m === 'putar' ? { mode: 'putar', id: q.id, cx: q.x + q.w / 2, cy: q.y + q.h / 2 } : { mode: 'sambung', dari: q.id, titik: titik(e) });
        }} />}
        {pDipilih && bisaEdit && !seret && a.terpilih.length <= 1 && dok.perangkat.length < MAKS_PERANGKAT && <PanahCepat p={pDipilih} area={area(pDipilih)} onTambah={arah => a.tambahCepat(pDipilih.id, arah)} />}
        <SorotTerpilih a={a} dok={dok} area={area} />
        {zDipilih && bisaEdit && (
          <PeganganZona zDipilih={zDipilih} tangkap={tangkap} setSeret={setSeret} />
        )}
        <PratinjauSeret panduan={panduan} seret={seret} asal={asal} />
        {(efektif === 'geser' || efektif === 'teks' || efektif === 'area' || efektif === 'panah') && (
          <rect width={H.w} height={H.h} fill="transparent"
            style={{ cursor: efektif === 'geser' ? (seret?.mode === 'geser' ? 'grabbing' : 'grab') : efektif === 'teks' ? 'text' : 'crosshair', touchAction: 'none' }}
            onPointerDown={e => {
              e.stopPropagation(); tangkap(e);
              if (efektif === 'geser') { const w = wadahRef.current; setSeret({ mode: 'geser', x: e.clientX, y: e.clientY, sl: w?.scrollLeft ?? 0, st: w?.scrollTop ?? 0 }); return; }
              const q = titik(e), t = { x: snap(q.x), y: snap(q.y) };
              if (efektif === 'teks') { a.tambahTeks(t); setAlat('pilih'); return; }
              setSeret(efektif === 'panah' ? { mode: 'garisBaru', dari: t, ke: t } : { mode: 'zonaBaru', dari: t, ke: t });
            }} />
        )}
        {gambarAktif && (
          <LapisGambarKabel
            asalGambar={asalGambar} keTujuan={keTujuan} gambar={gambar} kursor={kursor} perangkatDi={perangkatDi}
            pratinjau={pratinjau} H={H} klikGambar={klikGambar} setKursor={setKursor} titik={titik}
          />
        )}
      </svg>
      </div>
      </div>
      {alat !== 'pilih' && (
        <PetunjukAlat alat={alat} onTutup={() => setAlat('pilih')} sumber={!!sumber}
          garis={modeGambar ? (!gambar.dari ? 'asal' : gambar.titik.length) : undefined}
          preset={modeGambar ? { nilai: a.presetTerakhir, onPilih: a.setPresetTerakhir } : undefined} />
      )}
    </div>
  );
}
