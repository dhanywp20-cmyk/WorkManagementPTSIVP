import { esc } from './teks-aman';
import { muatGambar as muatGambarDasar } from './gambar-bersama';
import { atributNonce } from './keamanan/nonce-klien';

const muatGambar = (src: string) => muatGambarDasar(src, 'Gambar tidak bisa dimuat');

export { esc };

export function escObjek<T>(o: T, dalam = 0): T {
  if (typeof o === 'string') return esc(o) as unknown as T;
  if (dalam > 4 || o === null || typeof o !== 'object') return o;
  if (Array.isArray(o)) return o.map(x => escObjek(x, dalam + 1)) as unknown as T;
  return Object.fromEntries(Object.entries(o as Record<string, unknown>).map(([k, v]) => [k, escObjek(v, dalam + 1)])) as T;
}

export const urlAman = (u: unknown): string => {
  const s = String(u ?? '').trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(s) ? s : '';
};

export interface Info { label: string; nilai: string; sorot?: boolean }

export interface Statistik { label: string; nilai: string; ket?: string }

export interface SeksiGambar {
  judul: string; jenis: 'gambar'; svg: string[];
  ket?: string[]; peringatan?: string[];
  sudut?: Statistik; statistik?: Statistik[];
}

export type Seksi =
  | { judul: string; jenis: 'info'; kiri: Info[]; kanan?: Info[] }
  | { judul: string; jenis: 'tabel'; kepala: string[]; isi: string[][]; rataKanan?: number[] }
  | { judul: string; jenis: 'html'; html: string }
  | SeksiGambar;

export interface Lembar {
   judul: string;
   subjudul: string;
   kepala: [string, string][];
  seksi: Seksi[];
  catatan?: string;
   tandaTangan?: { label: string; nama?: string }[];
   warna?: [string, string];
   kaki?: string;
   mendatar?: boolean;
}

const kotakInfo = (i: Info) =>
  `<div class="info-box"><div class="info-label">${esc(i.label)}</div><div class="info-value${i.sorot ? ' sorot' : ''}">${esc(i.nilai || '—')}</div></div>`;

const LABEL_KECIL = 'font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b';

const statistikHtml = (x: Statistik) => `<div style="padding:8px 12px;border-left:1px solid #e2e8f0"><div style="${LABEL_KECIL}">${esc(x.label)}</div>`
  + `<div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:2px">${esc(x.nilai)}</div>${x.ket ? `<div style="font-size:10.5px;color:#64748b">${esc(x.ket)}</div>` : ''}</div>`;

const svgMuat = (x: string) => (/^<svg\b[^>]*\sstyle=/.test(x) ? x : x.replace('<svg ', '<svg style="max-width:100%;height:auto;display:block;margin:0 auto 10px" '));

function gambarHtml(s: SeksiGambar): string {
  const teks = [...(s.ket ?? []).map(k => `<p style="margin:6px 0 0;font-size:11px;color:#475569">${esc(k)}</p>`),
    ...(s.peringatan ?? []).map(k => `<p style="margin:4px 0 0;font-size:11px;color:#b91c1c">${esc(k)}</p>`)].join('');
  if (!s.sudut && !s.statistik?.length) return `<div class="diagram">${s.svg.map(svgMuat).join('')}${teks}</div>`;
  const sudut = s.sudut ? `<div style="display:flex;justify-content:flex-end;padding:10px 14px 0"><div style="text-align:right">`
    + `<div style="${LABEL_KECIL};font-size:10px">${esc(s.sudut.label)}</div><div style="font-size:20px;font-weight:800;color:#0f172a;line-height:1.15">${esc(s.sudut.nilai)}</div>`
    + `${s.sudut.ket ? `<div style="font-size:11px;color:#475569">${esc(s.sudut.ket)}</div>` : ''}</div></div>` : '';
  const stat = s.statistik?.length ? `<div style="display:grid;grid-template-columns:repeat(${s.statistik.length},1fr);border-top:1px solid #e2e8f0;background:#f8fafc;margin-left:-1px">`
    + `${s.statistik.map(statistikHtml).join('')}</div>` : '';
  return `<div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#fff;break-inside:avoid;page-break-inside:avoid">${sudut}${s.svg.join('')}${stat}</div>`
    + (teks ? `<div class="diagram">${teks}</div>` : '');
}

function seksiHtml(s: Seksi): string {
  const isi = s.jenis === 'info'
    ? (s.kanan?.length
      ? `<div class="grid2"><div>${s.kiri.map(kotakInfo).join('')}</div><div>${s.kanan.map(kotakInfo).join('')}</div></div>`
      : s.kiri.map(kotakInfo).join(''))
    : s.jenis === 'tabel'
      ? `<table${s.kepala.length >= 7 ? ' class="rapat"' : ''}><thead><tr>${s.kepala.map((k, i) => `<th${s.rataKanan?.includes(i) ? ' class="r"' : ''}>${esc(k)}</th>`).join('')}</tr></thead>
         <tbody>${s.isi.map(r => `<tr>${r.map((c, i) => `<td${s.rataKanan?.includes(i) ? ' class="r"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : s.jenis === 'gambar' ? gambarHtml(s) : s.html;
  return `<div class="section"><div class="section-title">${esc(s.judul)}</div>${isi}</div>`;
}

export const SKALA_GAMBAR = [0.95, 0.9, 0.85, 0.8, 0.75];

export const HITUNG_HALAMAN = 'function (blok, P) { var n = 1, y = 0; for (var i = 0; i < blok.length; i++) { var h = blok[i].h, mb = blok[i].mb; '
  + 'if (y > 0 && y + h > P + 0.5 && h <= P) { n++; y = 0; } '
  + 'if (y + h > P + 0.5) { var lebih = y + h - P, tambah = Math.ceil(lebih / P - 1e-6); n += tambah; y = lebih - (tambah - 1) * P; } else y += h; '
  + 'y = Math.min(P, y + mb); } return n; }';

const skripPas = (lebarMm: number, tinggiMm: number) => `(function () {
  var hitung = ${HITUNG_HALAMAN}, skala = ${JSON.stringify(SKALA_GAMBAR)}, MM = 96 / 25.4;
  var hal = document.querySelector('.page'); if (!hal) return;
  var akar = document.documentElement, badan = document.body.style, gambar = hal.querySelectorAll('.section svg, .section img');
  function batasi(asli, s) {
    for (var i = 0; i < gambar.length; i++) gambar[i].style.maxHeight = s < 1 && asli[i] > 40 ? asli[i] * s + 'px' : '';
  }
  function halaman(asli, s) {
    batasi(asli, s);
    var blok = Array.prototype.map.call(hal.children, function (el) { return { h: el.getBoundingClientRect().height, mb: parseFloat(getComputedStyle(el).marginBottom) || 0 }; });
    return hitung(blok, ${tinggiMm} * MM);
  }
  function pas() {
    akar.classList.add('ukur'); badan.width = ${lebarMm} * MM + 'px';
    batasi([], 1);
    var asli = Array.prototype.map.call(gambar, function (g) { return g.getBoundingClientRect().height; });
    var awal = halaman(asli, 1), s = 1;
    if (awal > 1) for (var j = 0; j < skala.length; j++) if (halaman(asli, skala[j]) < awal) { s = skala[j]; break; }
    batasi(asli, 1);
    var css = '';
    for (var k = 0; k < gambar.length; k++) {
      gambar[k].setAttribute('data-pas', String(k));
      if (s < 1 && asli[k] > 40) css += '[data-pas="' + k + '"]{max-height:' + (asli[k] * s).toFixed(1) + 'px;object-fit:contain}';
    }
    akar.classList.remove('ukur'); badan.width = '';
    var gaya = document.getElementById('pas-cetak');
    if (!gaya) { gaya = document.createElement('style'); gaya.id = 'pas-cetak'; document.head.appendChild(gaya); }
    gaya.textContent = css ? '@media print {' + css + '}' : '';
  }
  pas(); window.addEventListener('load', pas);
})();`;

export function htmlLembar(l: Lembar): string {
  const dicetak = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8">
<title>${esc(l.judul)} — ${esc(l.subjudul)}</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
@page { size: A4${l.mendatar ? ' landscape' : ''}; margin: 12mm; }
body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; background: #fff; font-size: 12.5px; }
.page { padding: 24px 28px; max-width: ${l.mendatar ? 1300 : 940}px; margin: 0 auto; }
.header { background: linear-gradient(135deg,${esc(l.warna?.[0] ?? '#1d4ed8')},${esc(l.warna?.[1] ?? '#1e3a8a')}); color: #fff; border-radius: 12px; padding: 16px 20px; margin-bottom: 18px;
  display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.header h1 { font-size: 17px; font-weight: 800; margin-bottom: 3px; }
.header p { font-size: 11.5px; opacity: .88; }
.header-right { text-align: right; font-size: 11px; opacity: .9; line-height: 1.75; white-space: nowrap; }
.section { border: 1.5px solid #e2e8f0; border-radius: 10px; margin-bottom: 14px; overflow: hidden; page-break-inside: avoid; }
.section-title { background: #eff6ff; color: #1e3a8a; padding: 8px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase;
  letter-spacing: .07em; border-bottom: 1px solid #dbeafe; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; }
.grid2 > div:first-child { border-right: 1px solid #e2e8f0; }
.info-box { padding: 9px 14px; border-bottom: 1px solid #e2e8f0; }
.info-box:last-child { border-bottom: none; }
.info-label { font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; color: #94a3b8; margin-bottom: 2px; }
.info-value { font-size: 12.5px; font-weight: 600; color: #1e293b; line-height: 1.45; }
.info-value.sorot { font-size: 15px; font-weight: 800; color: #1d4ed8; }
table { width: 100%; border-collapse: collapse; }
th { background: #f8fafc; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: #64748b; padding: 7px 12px; border-bottom: 1px solid #e2e8f0; }
td { padding: 7px 12px; border-bottom: 1px solid #f1f5f9; font-size: 12px; }
/* Tabel berkolom banyak: lebih rapat & teks boleh turun baris supaya tidak terpotong di tepi kanan A4. */
table.rapat th, table.rapat td { padding: 6px 7px; overflow-wrap: break-word; }
table.rapat td { font-size: 11px; }
tr:last-child td { border-bottom: none; }
.r { text-align: right; }
.gambar { padding: 12px; display: grid; gap: 10px; }
.gambar.dua { grid-template-columns: 1fr 1fr; }
.gambar figure { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
.gambar img { width: 100%; display: block; }
.gambar figcaption { font-size: 10.5px; color: #64748b; padding: 5px 8px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
.diagram { padding: 14px; text-align: center; }
.baik { color: #047857; font-weight: 700; } .buruk { color: #b91c1c; font-weight: 700; }
.catatan { font-size: 10.5px; color: #64748b; line-height: 1.6; margin: 4px 2px 0; }
.akhir { break-inside: avoid; page-break-inside: avoid; break-before: avoid; page-break-before: avoid; }
.ttd { display: flex; gap: 48px; margin-top: 24px; }
.ttd > div { flex: 0 0 200px; border-top: 1.5px solid #334155; padding-top: 8px; }
.ttd .l { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .06em; }
.ttd .n { margin-top: 6px; font-size: 12.5px; font-weight: 800; color: #1e3a8a; min-height: 16px; }
.footer { margin-top: 18px; padding-top: 10px; border-top: 1.5px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; }
@media print { .page { padding: 0; } }
html.ukur .page { padding: 0; max-width: none; }
</style></head>
<body><div class="page">
<div class="header">
  <div><h1>${esc(l.judul)}</h1><p>${esc(l.subjudul)}</p></div>
  <div class="header-right">${[['Dicetak', dicetak], ...l.kepala].filter(([, v]) => v).map(([k, v]) => `<div><b>${esc(k)}:</b> ${esc(v)}</div>`).join('')}</div>
</div>
${l.seksi.map(seksiHtml).join('\n')}
<div class="akhir">
${l.catatan ? `<p class="catatan">${esc(l.catatan)}</p>` : ''}
${l.tandaTangan?.length ? `<div class="ttd">${l.tandaTangan.map(t => `<div><div class="l">${esc(t.label)}</div><div class="n">${esc(t.nama ?? '')}</div></div>`).join('')}</div>` : ''}
<div class="footer"><div>${esc(l.kaki ?? 'IndoVisual Professional Tools — AV Solution Tools')}</div><div>Dicetak: ${esc(dicetak)}</div></div>
</div>
</div><script${atributNonce()}>${l.mendatar ? skripPas(273, 186) : skripPas(186, 273)}</script></body></html>`;
  return html;
}

type JendelaAndroid = Window & { __wmAndroid?: boolean; __unduhBlob?: (href: string, nama: string) => void };
function jendelaAndroid(): JendelaAndroid | null {
  for (const w of [window, (() => { try { return window.top; } catch { return null; } })()] as (Window | null)[]) {
    try { if (w && (w as JendelaAndroid).__wmAndroid) return w as JendelaAndroid; } catch {  }
  }
  return null;
}

export function siapkanCetak(): { isi: (l: Lembar) => void; batal: () => void } {
  const w = (jendelaAndroid() ?? window).open('', '_blank');
  return {
    isi: l => { if (w) { w.document.write(htmlLembar(l)); w.document.close(); setTimeout(() => w.print(), 400); } },
    batal: () => { try { w?.close(); } catch {  } },
  };
}

export function siapkanCetakHtml(): { isi: (html: string) => void; batal: () => void } {
  const w = (jendelaAndroid() ?? window).open('', '_blank');
  return {
    isi: html => { if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500); } },
    batal: () => { try { w?.close(); } catch {  } },
  };
}

export function bukaCetak(l: Lembar): void {
  siapkanCetak().isi(l);
}

export const namaBerkas = (...bagian: string[]) =>
  bagian.filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 120) || 'tools-team';

export function unduhUrl(url: string, nama: string) {
  const android = jendelaAndroid();
  if (android?.__unduhBlob) { android.__unduhBlob(url, nama); return; }
  const a = document.createElement('a');
  a.href = url; a.download = nama;
  document.body.appendChild(a); a.click(); a.remove();
}

export function unduhKanvasPNG(c: HTMLCanvasElement, nama: string): Promise<void> {
  return new Promise((ok, gagal) => c.toBlob(b => {
    if (!b) { gagal(new Error('PNG gagal dibuat')); return; }
    const url = URL.createObjectURL(b);
    unduhUrl(url, nama.endsWith('.png') ? nama : `${nama}.png`);
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    ok();
  }, 'image/png'));
}

export async function unduhSvgPNG(svg: string, nama: string, skala = 2): Promise<void> {
  const w = Number(/\swidth="([\d.]+)"/.exec(svg)?.[1] ?? 1000), h = Number(/\sheight="([\d.]+)"/.exec(svg)?.[1] ?? 600);
  const img = await muatGambar(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const c = document.createElement('canvas');
  c.width = Math.round(w * skala); c.height = Math.round(h * skala);
  const g = c.getContext('2d'); if (!g) throw new Error('Kanvas tidak tersedia');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  await unduhKanvasPNG(c, nama);
}

export async function unduhLembarPNG(l: Lembar, nama: string, skala = 2): Promise<void> {
  const LEBAR = l.mendatar ? 1300 : 940;
  const ifr = document.createElement('iframe');
  ifr.setAttribute('aria-hidden', 'true');
  ifr.style.cssText = `position:fixed;left:-20000px;top:0;width:${LEBAR}px;height:1200px;border:0;visibility:hidden`;
  document.body.appendChild(ifr);
  try {
    const doc = ifr.contentDocument; if (!doc) throw new Error('Lembar tidak bisa dibuat');
    doc.open(); doc.write(htmlLembar(l)); doc.close();
    await Promise.all([...doc.images].map(img => (img.complete ? null : new Promise(r => { img.onload = img.onerror = r; }))));
    await new Promise(r => setTimeout(r, 30));
    const gaya = doc.querySelector('style');
    if (gaya) doc.body.insertBefore(gaya.cloneNode(true), doc.body.firstChild);
    const tinggi = Math.ceil(Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight));
    const badan = new XMLSerializer().serializeToString(doc.body);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LEBAR}" height="${tinggi}"><foreignObject x="0" y="0" width="100%" height="100%">${badan}</foreignObject></svg>`;
    await unduhSvgPNG(svg, nama, skala);
  } finally { ifr.remove(); }
}

