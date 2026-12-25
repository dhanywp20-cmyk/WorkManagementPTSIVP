'use client';
import { useEffect } from 'react';
import type { KeadaanDesain } from '../useKeadaanDesain';
import { pasangGizmo } from './gizmo-seret';
import { muatModulTiga, type ModulTiga } from './muat-modul';
import { buatPanggung, type Panggung } from './panggung';
import { pasangPenunjuk } from './penunjuk-kanvas';
import { jalankanPutaran } from './putaran-render';
import type { Mesin } from './tipe';
import { useModeSeret } from './useModeSeret';

function ikutiUkuran({ renderer, labelRenderer, kamera }: Panggung, wadah: HTMLElement) {
  const atur = () => {
    const w = wadah.clientWidth, h = wadah.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); labelRenderer.setSize(w, h);
    kamera.aspect = w / Math.max(1, h); kamera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(atur); ro.observe(wadah); atur();
  return () => ro.disconnect();
}

function nyalakanMesin(modul: ModulTiga, wadah: HTMLElement, K: KeadaanDesain) {
  const { mesin, gambarLayar } = K;
  const { THREE, CSS2DObject, GLTFExporter, GLTFLoader } = modul;
  const panggung = buatPanggung(modul, wadah);
  const { buang, ...isiPanggung } = panggung;
  panggung.orbit.addEventListener('start', () => { if (mesin.current) mesin.current.terbang = null; });
  const gizmo = pasangGizmo(modul, panggung, wadah, K);

  mesin.current = {
    THREE, ...isiPanggung,
    gizmo: gizmo as unknown as Mesin['gizmo'],
    CSS2DObject: CSS2DObject as unknown as Mesin['CSS2DObject'],
    GLTFExporter: GLTFExporter as unknown as Mesin['GLTFExporter'],
    GLTFLoader: GLTFLoader as unknown as Mesin['GLTFLoader'],
    cache: new Map(),
    terbang: null,
  };
  const lepasUkuran = ikutiUkuran(panggung, wadah);
  const batalUkur = pasangPenunjuk(THREE, panggung, gizmo, K);
  const hentikan = jalankanPutaran(THREE, panggung, wadah, K);

  return () => {
    hentikan(); lepasUkuran(); batalUkur();
    try { gizmo.detach(); (gizmo as unknown as { disconnect?: () => void }).disconnect?.(); } catch { }
    try { panggung.orbit.dispose(); } catch { }
    gambarLayar.current.forEach(t => t.dispose()); gambarLayar.current.clear();
    buang();
  };
}

export function useMesin(K: KeadaanDesain) {
  const { wadahRef, setSiap, setGalat } = K;

  useEffect(() => {
    let hidup = true;
    let bersihkan = () => {};
    (async () => {
      try {
        const modul = await muatModulTiga();
        const wadah = wadahRef.current;
        if (!hidup || !wadah) return;
        bersihkan = nyalakanMesin(modul, wadah, K);
        setSiap(true);
      } catch (e) {
        setGalat('Perangkat/peramban ini tidak mendukung WebGL untuk tampilan 3D. ' + ((e as Error).message ?? ''));
      }
    })();
    return () => { hidup = false; bersihkan(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useModeSeret(K);
}
