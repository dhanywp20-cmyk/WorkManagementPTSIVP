'use client';
import { useEffect } from 'react';
import type { KeadaanDesain } from '../useKeadaanDesain';

export function useModeSeret({ mesin, modeSeret, siap }: Pick<KeadaanDesain, 'mesin' | 'modeSeret' | 'siap'>) {
  useEffect(() => {
    const m = mesin.current; if (!m || !siap) return;
    const { MOUSE, TOUCH } = m.THREE;
    const kanvas = m.renderer.domElement;
    let spasi = false, diAtas = false;
    const pasang = () => {
      const geser = modeSeret === 'geser' || spasi;
      m.orbit.mouseButtons = { LEFT: geser ? MOUSE.PAN : MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: geser ? MOUSE.ROTATE : MOUSE.PAN };
      m.orbit.touches = { ONE: modeSeret === 'geser' ? TOUCH.PAN : TOUCH.ROTATE, TWO: modeSeret === 'geser' ? TOUCH.DOLLY_ROTATE : TOUCH.DOLLY_PAN };
      kanvas.style.cursor = spasi ? 'grab' : '';
    };
    pasang();
    const mengetik = (e: KeyboardEvent) => e.target instanceof Element && !!e.target.closest('input, textarea, select, [contenteditable="true"], [role=dialog]');
    const turun = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !diAtas || mengetik(e)) return;
      e.preventDefault();
      if (!spasi) { spasi = true; pasang(); }
    };
    const naik = (e: KeyboardEvent) => { if (e.code === 'Space' && spasi) { spasi = false; pasang(); } };
    const masuk = () => { diAtas = true; };
    const keluar = () => { diAtas = false; };
    window.addEventListener('keydown', turun);
    window.addEventListener('keyup', naik);
    kanvas.addEventListener('pointerenter', masuk);
    kanvas.addEventListener('pointerleave', keluar);
    return () => {
      window.removeEventListener('keydown', turun);
      window.removeEventListener('keyup', naik);
      kanvas.removeEventListener('pointerenter', masuk);
      kanvas.removeEventListener('pointerleave', keluar);
      kanvas.style.cursor = '';
    };
  }, [modeSeret, siap, mesin]);
}
