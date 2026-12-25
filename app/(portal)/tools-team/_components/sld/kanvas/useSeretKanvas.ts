'use client';

import { useState, type SetStateAction, type Dispatch, type RefObject } from 'react';
import { type Panduan, posisiAwal, jepret, kotakDari, idDalamKotak } from '@/lib/sld/pilih';
import { perluasGrup, adaGrup } from '@/lib/sld/kelompok';
import { type Titik, UKURAN_MIN, type Perangkat, type DokSLD } from '@/lib/sld/tipe';
import { kotakTampak, sudutSah, geserRuas, geserSudut, jalurDari } from '@/lib/sld/gambar/geometri';
import { arahGaris, titikGB, ubahUjungGB, PANJANG_MIN_GARIS } from '@/lib/sld/gambar/garis-bebas';
import { type Seret, snap } from './KanvasBantu';
import type { Alat } from '../useKeadaanSLD';
import type { KeadaanSLD } from '../useKeadaanSLD';

export interface SeretKanvasParams {
  efektif: Alat;
  a: KeadaanSLD;
  jenisId: (id: string) => 'p' | 't' | 'z' | 'g';
  pakaiFormat: (id: string) => void;
  bisaEdit: boolean;
  tangkap: (e: React.PointerEvent) => void;
  titik: (e: { clientX: number; clientY: number; }) => Titik;
  dok: DokSLD;
  wadahRef: RefObject<HTMLDivElement | null>;
  pakaiJepret: boolean;
  perangkatDi: (t: Titik) => Perangkat | undefined;
  setAlat: Dispatch<SetStateAction<Alat>>;
}

export function useSeretKanvas({
  efektif, a, jenisId, pakaiFormat, bisaEdit, tangkap, titik, dok, wadahRef, pakaiJepret, perangkatDi, setAlat,
}: SeretKanvasParams) {
  const [seret, setSeret] = useState<Seret | null>(null);
  const [panduan, setPanduan] = useState<Panduan[]>([]);

  const mulaiObjek = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (efektif === 'hapus') { a.hapus({ jenis: jenisId(id), id }); return; }
    if (efektif === 'format') { pakaiFormat(id); return; }
    if (!bisaEdit) return;
    if (e.shiftKey) { a.togglePilih(id); return; }
    tangkap(e);
    if (e.ctrlKey || e.metaKey || e.altKey) { e.preventDefault(); setSeret({ mode: 'tunda', id, mulai: titik(e), cx: e.clientX, cy: e.clientY }); return; }
    const ikut = a.terpilih.includes(id), ids = ikut ? a.terpilih : perluasGrup(dok, [id]);
    if (!ikut) a.pilihBanyak([id]);
    mulaiGrup(dok, ids, id, titik(e), ikut && ids.length > 1 && adaGrup(dok, [id]) ? id : undefined);
  };
  const mulaiGrup = (d: typeof dok, ids: string[], id: string, mulai: Titik, sub?: string) => {
    const p = d.perangkat.find(x => x.id === id), s = new Set(ids);
    setSeret({ mode: 'grup', mulai, sub, awal: posisiAwal(d, ids), kotak: p ? kotakTampak(p) : undefined, lain: p ? d.perangkat.filter(q => !s.has(q.id)).map(kotakTampak) : [] });
  };
  const gerak = (e: React.PointerEvent) => {
    if (!seret) return;
    if (seret.mode === 'geser') {
      const w = wadahRef.current;
      if (w) { w.scrollLeft = seret.sl - (e.clientX - seret.x); w.scrollTop = seret.st - (e.clientY - seret.y); }
      return;
    }
    const t = titik(e);
    if (seret.mode === 'tunda') {
      if (Math.hypot(e.clientX - seret.cx, e.clientY - seret.cy) < 4) return;
      const ids = a.terpilih.includes(seret.id) ? a.terpilih : [seret.id];
      const h = a.gandakan(ids, { x: 0, y: 0 });
      if (!h) { setSeret(null); return; }
      const utama = h.ids[[...dok.perangkat, ...dok.teks, ...(dok.zona ?? []), ...(dok.garisBebas ?? [])].filter(o => ids.includes(o.id)).findIndex(o => o.id === seret.id)] ?? h.ids[0];
      mulaiGrup(h.dok, h.ids, utama, seret.mulai);
      return;
    }
    if (seret.mode === 'grup') {
      let dx = t.x - seret.mulai.x, dy = t.y - seret.mulai.y, garis: Panduan[] = [];
      if (seret.kotak && !e.shiftKey && pakaiJepret) {
        const j = jepret({ ...seret.kotak, x: seret.kotak.x + dx, y: seret.kotak.y + dy }, seret.lain);
        dx += j.dx; dy += j.dy; garis = j.garis;
      }
      a.geserGrup(seret.awal, dx, dy); setPanduan(garis);
    }
    else if (seret.mode === 'kotak' || seret.mode === 'zonaBaru') setSeret({ ...seret, ke: t });
    else if (seret.mode === 'garisBaru') setSeret({ ...seret, ke: arahGaris(seret.dari, t, e.shiftKey) });
    else if (seret.mode === 'ujungGaris') {
      const g = dok.garisBebas?.find(x => x.id === seret.id), [pa, pb] = g ? titikGB(g) : [];
      if (g) a.ubahGarisBebas(g.id, ubahUjungGB(g, seret.ujung, arahGaris(seret.ujung === 'a' ? pb! : pa!, t, e.shiftKey)));
    }
    else if (seret.mode === 'ukurZona') a.ubahZona(seret.id, { w: Math.max(10, snap(t.x - seret.x0)), h: Math.max(8, snap(t.y - seret.y0)) });
    else if (seret.mode === 'ukur') a.ubahPerangkat(seret.id, { w: Math.max(UKURAN_MIN.w, snap(t.x - seret.x0)), h: Math.max(UKURAN_MIN.h, snap(t.y - seret.y0)) });
    else if (seret.mode === 'sambung') setSeret({ ...seret, titik: t });
    else if (seret.mode === 'putar') {
      const sudut = (Math.atan2(t.y - seret.cy, t.x - seret.cx) * 180) / Math.PI + 90;
      a.ubahPerangkat(seret.id, { putar: sudutSah(e.shiftKey ? sudut : Math.round(sudut / 15) * 15) || undefined });
    }
    else if (seret.mode === 'ruas') {
      const baru = geserRuas(seret.awal, seret.k, snap(seret.tegak ? t.x : t.y));
      a.ubahKabel(seret.id, { tengah: undefined, jalur: baru.slice(1, -1) });
    }
    else if (seret.mode === 'sudut') {
      const baru = geserSudut(seret.awal, seret.k, { x: snap(t.x), y: snap(t.y) });
      a.ubahKabel(seret.id, { tengah: undefined, jalur: baru.slice(1, -1) });
    }
  };
  const lepas = (e: React.PointerEvent) => {
    if (seret?.mode === 'tunda') a.togglePilih(seret.id);
    if (seret?.mode === 'grup' && seret.sub) { const t = titik(e); if (Math.hypot(t.x - seret.mulai.x, t.y - seret.mulai.y) < 0.3) a.pilihBanyak([seret.sub], true); }
    if (seret?.mode === 'sambung') {
      const tujuan = perangkatDi(titik(e));
      if (tujuan && tujuan.id !== seret.dari) a.hubungkan(seret.dari, tujuan.id);
    }
    if (seret?.mode === 'kotak') {
      const m = kotakDari(seret.dari, titik(e));
      if (m.w < 1 && m.h < 1) a.pilihBanyak([]);
      else a.pilihBanyak([...(e.shiftKey ? a.terpilih : []), ...idDalamKotak(dok, m)]);
    }
    if (seret?.mode === 'zonaBaru') {
      const m = kotakDari(seret.dari, titik(e));
      if (m.w < 4 || m.h < 4) a.tambahZona({ x: snap(seret.dari.x), y: snap(seret.dari.y) });
      else a.tambahZona({ x: snap(m.x), y: snap(m.y) }, undefined, { w: snap(m.w), h: snap(m.h) });
      setAlat('pilih');
    }
    if (seret?.mode === 'garisBaru' && Math.hypot(seret.ke.x - seret.dari.x, seret.ke.y - seret.dari.y) >= PANJANG_MIN_GARIS) { a.tambahGarisBebas(seret.dari, seret.ke); setAlat('pilih'); }
    if (seret?.mode === 'ruas' || seret?.mode === 'sudut') {
      const c = dok.kabel.find(k => k.id === seret.id);
      if (c?.jalur) a.ubahKabel(seret.id, { jalur: jalurDari([seret.awal[0], ...c.jalur, seret.awal[seret.awal.length - 1]]) });
    }
    setSeret(null); setPanduan([]);
  };

  return { seret, setSeret, panduan, setPanduan, mulaiObjek, gerak, lepas };
}
