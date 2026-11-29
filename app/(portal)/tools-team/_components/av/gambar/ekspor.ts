import type { Seksi } from '../../bersama/cetak';

export type KunciGambar = 'pandang' | 'rak' | 'denah-speaker' | 'videowall' | 'lempar';

const GAYA = 'display:block;width:100%;height:auto;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc';

export function svgGambar(el: Element | null | undefined, maksLebar?: number): string {
  if (!el || typeof XMLSerializer === 'undefined') return '';
  const k = el.cloneNode(true) as Element;
  k.removeAttribute('class');
  k.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  k.setAttribute('style', `${GAYA}${maksLebar ? `;max-width:${maksLebar}px;margin:0 auto` : ''}`);
  return new XMLSerializer().serializeToString(k);
}

export function seksiGambar(judul: string, kunci: KunciGambar, maksLebar?: number): Seksi[] {
  if (typeof document === 'undefined') return [];
  const svg = svgGambar(document.querySelector(`svg[data-gambar-av="${kunci}"]`), maksLebar);
  return svg ? [{ judul, jenis: 'html', html: `<div class="diagram">${svg}</div>` }] : [];
}
