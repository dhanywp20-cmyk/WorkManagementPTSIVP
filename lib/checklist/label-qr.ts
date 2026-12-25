import { esc } from '@/lib/umum/teks-aman';
import type { DokChecklist, ItemBarang } from './barang';

export type UkuranLabel = 'a4-24' | 'a4-40' | 'termal-50x30';
export const UKURAN_LABEL: { v: UkuranLabel; l: string; w: number; h: number; kolom: number; baris: number }[] = [
  { v: 'a4-24', l: 'A4 · 24 label 70 × 37 mm (3 × 8)', w: 70, h: 37, kolom: 3, baris: 8 },
  { v: 'a4-40', l: 'A4 · 40 label 52,5 × 29,7 mm (4 × 10)', w: 52.5, h: 29.7, kolom: 4, baris: 10 },
  { v: 'termal-50x30', l: 'Printer label termal 50 × 30 mm', w: 50, h: 30, kolom: 1, baris: 1 },
];
export const MAKS_SALINAN = 50, MAKS_LABEL = 1000;

export interface CalonLabel { judul: string; sn: string; sub: string; teks: string }
export interface Label { judul: string; sn: string; sub: string; qr: string }
export interface OpsiLabel { hanyaSn: boolean; ulangQty: boolean }

const qtyAngka = (q: string) => { const n = parseInt(q.replace(/[^\d]/g, ''), 10); return Number.isFinite(n) && n > 0 ? n : 1; };

export function isiQr(it: ItemBarang, d: Pick<DokChecklist, 'nomor' | 'project'>, ke?: { i: number; n: number }): string {
  return [it.nama, it.spek && `Spek: ${it.spek}`, it.sn && `SN: ${it.sn}`, d.nomor && `Dok: ${d.nomor}`, d.project && `Project: ${d.project}`, ke && ke.n > 1 && `Unit ${ke.i}/${ke.n}`]
    .filter(Boolean).join('\n').slice(0, 600);
}

export function daftarLabel(d: Pick<DokChecklist, 'items' | 'nomor' | 'project'>, o: OpsiLabel): CalonLabel[] {
  return d.items
    .filter(it => !it.grup && it.nama.trim() && (!o.hanyaSn || !!it.sn?.trim()))
    .flatMap(it => {
      const n = o.ulangQty && !it.sn?.trim() ? Math.min(MAKS_SALINAN, qtyAngka(it.qty)) : 1;
      return Array.from({ length: n }, (_, i): CalonLabel => ({
        judul: it.nama, sn: it.sn?.trim() ?? '', teks: isiQr(it, d, { i: i + 1, n }),
        sub: [d.project, d.nomor, n > 1 ? `${i + 1}/${n}` : ''].filter(Boolean).join(' · '),
      }));
    })
    .slice(0, MAKS_LABEL);
}

export function htmlLabel(label: Label[], ukuran: UkuranLabel, judulDok: string): string {
  const u = UKURAN_LABEL.find(x => x.v === ukuran) ?? UKURAN_LABEL[0];
  const termal = u.kolom === 1;
  const qr = Math.min(u.h - 4, u.w * 0.42);
  const sel = label.map(l => `<div class="l"><img src="${esc(l.qr)}" alt=""><div class="t"><b>${esc(l.judul)}</b>${
    l.sn ? `<span class="sn">SN ${esc(l.sn)}</span>` : ''}${l.sub ? `<span>${esc(l.sub)}</span>` : ''}</div></div>`).join('');
  const halaman = termal ? `@page{size:${u.w}mm ${u.h}mm;margin:0}` : '@page{size:A4;margin:0}';
  const kisi = termal ? '' : `.k{display:grid;grid-template-columns:repeat(${u.kolom},${u.w}mm);grid-auto-rows:${u.h}mm;width:${u.w * u.kolom}mm;margin:${
    (297 - u.h * u.baris) / 2}mm auto 0}`;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(judulDok)}</title><style>${halaman}*{box-sizing:border-box}
body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#111}${kisi}
.l{width:${u.w}mm;height:${u.h}mm;padding:2mm;display:flex;gap:2mm;align-items:center;overflow:hidden;${termal ? 'page-break-after:always;' : 'outline:0.2mm dashed #ccc;'}}
.l img{width:${qr}mm;height:${qr}mm;flex:none}.t{min-width:0;display:flex;flex-direction:column;gap:0.6mm;font-size:${termal ? 7.5 : 7}pt;line-height:1.15}
.t b{font-size:${termal ? 8.5 : 8}pt;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.sn{font-family:monospace;font-weight:bold}
.t span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media print{.l{outline:none}}</style></head><body><div class="k">${sel}</div></body></html>`;
}
