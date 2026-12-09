'use client';
import { useEffect } from 'react';
import { type Benda, dariBawah, keDunia, lensaProyektor, type Pandangan, ruangDari, type Titik } from '../inti';
import type { KeadaanDesain } from '../useKeadaanDesain';
import { ARAH_SUDUT, type Mesin, type Sudut } from './tipe';
import { posisiPas, terbangKe } from './kamera';

const SUDUT_BIASA = Math.PI / 2 - 0.02;
const orbitBiasa = (m: Mesin, sudut = SUDUT_BIASA) => { m.orbit.maxPolarAngle = sudut; };

export function useKamera(K: KeadaanDesain) {
  const { analisis, batas, benda, fokusRuang, kameraSiap, kotakRuang, mesin, pasSetelahTemplate, pilih, ruang, setTampilan, siap, sudutRef } = K;
  const fokusKotak = (fk: 'semua' | number) => {
    const { THREE } = mesin.current!;
    const k = fk === 'semua' ? null : kotakRuang[fk] ?? null;
    const x0 = k ? k.x0 : 0, x1 = k ? k.x0 + k.p : batas.x, z1 = k ? k.l : batas.z, t = k ? k.t : batas.t;
    return { target: new THREE.Vector3((x0 + x1) / 2, Math.min(1.2, t * 0.4), z1 / 2), kotak: new THREE.Box3(new THREE.Vector3(x0, 0, 0), new THREE.Vector3(x1, t, z1)) };
  };

  const kameraKe = (sudut: Sudut | 'kursi', fk: 'semua' | number = fokusRuang, langsung = false) => {
    const m = mesin.current; if (!m) return;
    orbitBiasa(m);
    sudutRef.current = sudut;
    if (sudut === 'kursi') {
      const sel = benda.find(b => b.id === pilih && b.jenis === 'kursi');
      const ri = sel ? ruangDari(ruang, sel.x) : fk === 'semua' ? 0 : fk;
      const a = analisis.find(x => x.ri === ri) ?? analisis[0];
      const k = kotakRuang[ri] ?? kotakRuang[0];
      const p = sel ? { x: sel.x, z: sel.z } : a?.terjauhP ?? { x: k.x0 + k.p / 2, z: k.l - 0.5 };
      const target = a ? new m.THREE.Vector3(a.d.x, a.d.elev + a.d.h / 2, a.d.z) : new m.THREE.Vector3(k.x0 + k.p / 2, 1.2, 0);
      terbangKe(m, new m.THREE.Vector3(p.x, 1.2, p.z), target, langsung);
      return;
    }
    const { target, kotak } = fokusKotak(fk);
    terbangKe(m, posisiPas(m, target, new m.THREE.Vector3(...ARAH_SUDUT[sudut]).normalize(), kotak), target, langsung);
  };

  const pilihSudut = (sudut: Sudut | 'kursi', fk: 'semua' | number = fokusRuang) => {
    setTampilan(sudut === 'kursi' ? 'kursi' : sudut === 'atas' ? 'atas' : '3d');
    kameraKe(sudut, fk);
  };

  const pasKeLayar = (fk: 'semua' | number = fokusRuang, langsung = false, tidakLandai = false) => {
    const m = mesin.current; if (!m) return;
    orbitBiasa(m);
    const { target, kotak } = fokusKotak(fk);
    const arah = m.kamera.position.clone().sub(m.orbit.target).normalize();
    const iso = new m.THREE.Vector3(...ARAH_SUDUT.iso).normalize();
    if (tidakLandai && arah.y < iso.y * 0.8) {
      const datar = Math.hypot(arah.x, arah.z);
      if (datar < 1e-6) arah.copy(iso);
      else arah.set((arah.x / datar) * Math.sqrt(1 - iso.y ** 2), iso.y, (arah.z / datar) * Math.sqrt(1 - iso.y ** 2));
    }
    terbangKe(m, posisiPas(m, target, arah, kotak), target, langsung);
  };

  const zoom = (faktor: number) => {
    const m = mesin.current; if (!m) return;
    const jauh = m.kamera.position.clone().sub(m.orbit.target);
    jauh.setLength(Math.min(m.orbit.maxDistance, Math.max(m.orbit.minDistance, jauh.length() * faktor)));
    terbangKe(m, m.orbit.target.clone().add(jauh), m.orbit.target.clone());
  };

  const putarKamera = (derajat: number) => {
    const m = mesin.current; if (!m) return;
    const jauh = m.kamera.position.clone().sub(m.orbit.target).applyAxisAngle(new m.THREE.Vector3(0, 1, 0), (derajat * Math.PI) / 180);
    terbangKe(m, m.orbit.target.clone().add(jauh), m.orbit.target.clone());
  };

  const ambilPandangan = (): { pos: Titik; target: Titik } | null => {
    const m = mesin.current; if (!m) return null;
    const p = m.kamera.position, t = m.orbit.target;
    return { pos: [p.x, p.y, p.z], target: [t.x, t.y, t.z] };
  };

  const kePandangan = (v: Pandangan) => {
    const m = mesin.current; if (!m) return;
    orbitBiasa(m, dariBawah(v) ? Math.PI - 0.08 : SUDUT_BIASA);
    sudutRef.current = 'iso';
    setTampilan('3d');
    terbangKe(m, new m.THREE.Vector3(...v.pos), new m.THREE.Vector3(...v.target));
  };

  const fokusBenda = () => {
    const m = mesin.current; const o = pilih ? m?.cache.get(pilih)?.obj : null;
    if (!m || !o) return;
    const kotak = new m.THREE.Box3().setFromObject(o);
    const target = kotak.getCenter(new m.THREE.Vector3());
    kotak.expandByScalar(0.5);
    terbangKe(m, posisiPas(m, target, m.kamera.position.clone().sub(m.orbit.target).normalize(), kotak, 1.15), target);
  };

  const lihatPlafon = (fokus?: Benda | null) => {
    const m = mesin.current; if (!m) return;
    const p = fokus ?? benda.find(b => b.id === pilih && b.jenis === 'proyektor') ?? null;
    const ri = p ? ruangDari(ruang, p.x) : fokusRuang === 'semua' ? 0 : fokusRuang;
    const k = kotakRuang[ri] ?? kotakRuang[0];
    const lensa = p ? keDunia(p, lensaProyektor(p)) : null;
    const tx = lensa ? lensa[0] : k.x0 + k.p / 2, tz = lensa ? lensa[2] : k.l / 2;
    const mata = Math.max(0.6, Math.min(1.7, k.t - 0.9)), mundur = Math.min(p ? 2 : 3, Math.max(0.8, (k.t - mata) * (p ? 0.9 : 1.8)));
    const pos = new m.THREE.Vector3(
      Math.min(k.x0 + k.p - 0.3, Math.max(k.x0 + 0.3, tx + (tx > k.x0 + k.p / 2 ? -1 : 1) * mundur * 0.45)), mata,
      Math.min(k.l - 0.3, Math.max(0.3, tz + (tz > k.l / 2 ? -1 : 1) * mundur)));
    orbitBiasa(m, Math.PI - 0.08);
    setTampilan('3d');
    terbangKe(m, pos, new m.THREE.Vector3(tx, k.t - 0.05, tz));
  };

  useEffect(() => {
    if (!siap) return;
    if (!kameraSiap.current) { kameraSiap.current = true; kameraKe('iso', 'semua', true); return; }
    if (sudutRef.current === 'kursi') kameraKe('kursi'); else pasKeLayar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batas.x, batas.z, batas.t, siap]);
  useEffect(() => {
    if (!pasSetelahTemplate.current || !siap) return;
    const langsung = pasSetelahTemplate.current === 'langsung';
    pasSetelahTemplate.current = false;
    if (sudutRef.current === 'kursi') { sudutRef.current = 'iso'; setTampilan('3d'); }
    pasKeLayar('semua', langsung, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruang, siap]);

  return { ambilPandangan, fokusBenda, fokusKotak, kameraKe, kePandangan, lihatPlafon, pasKeLayar, pilihSudut, putarKamera, zoom };
}
