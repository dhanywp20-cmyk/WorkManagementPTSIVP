import { ARAH_TAMPAK, type T2, type Tampak2D, type Ukur2D } from '../inti';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
const pts = (pg: T2[]) => pg.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
export const angkaMm = (v: number) => `${Math.round(v).toLocaleString('id-ID')} mm`;

export const WARNA_UKUR = '#dc2626', WARNA_PENGGARIS = '#2563eb', WARNA_BUANG = '#ea580c', WARNA_MASUK = '#0284c7';
const WARNA: Partial<Record<string, [string, string]>> = {
  proyektor: ['#3f3f46', '#18181b'], layar: ['#ffffff', '#334155'], bidang: ['#f8fafc', '#475569'],
};

export interface Opsi2D { teks: boolean; ruang: boolean; dinding: boolean; sinar: boolean; ketSinar: boolean; label: boolean; kipas: boolean; grid: boolean; penggaris: boolean }
export const OPSI_2D_PENUH: Opsi2D = { teks: true, ruang: true, dinding: true, sinar: true, ketSinar: true, label: false, kipas: true, grid: false, penggaris: true };

function garisUkur(u: Ukur2D, fs: number, ns: string, k: number, warna = WARNA_UKUR): string {
  const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const a = [u.a[0] + n[0] * u.geser, u.a[1] + n[1] * u.geser], b = [u.b[0] + n[0] * u.geser, u.b[1] + n[1] * u.geser];
  const t = fs * 0.45, w = (u.tebal ? 1.6 : 1.1) * k;
  const ln = (p: number[], q: number[], lebar = w) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${warna}" stroke-width="${lebar}"${ns}/>`;
  let s = '';
  if (Math.abs(u.geser) > 1) s += ln(u.a, a, 0.7 * k) + ln(u.b, b, 0.7 * k);
  s += ln(a, b);
  for (const p of [a, b]) s += ln([p[0] - n[0] * t, p[1] - n[1] * t], [p[0] + n[0] * t, p[1] + n[1] * t]);
  let sudut = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  if (sudut > 90.5 || sudut < -89.5) sudut += 180;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ukuran = u.tebal ? fs * 1.25 : fs;
  const posisi = `translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${sudut.toFixed(2)})`;
  const gaya = `font-size="${ukuran.toFixed(1)}" font-weight="700" fill="${warna}" stroke="#fff" stroke-width="${(ukuran * 0.25).toFixed(1)}"`;
  return `${s}<g transform="${posisi}"><text y="${(-ukuran * 0.35).toFixed(1)}" text-anchor="middle" ${gaya}`
    + ` paint-order="stroke" font-family="system-ui,Segoe UI,Arial,sans-serif">${angkaMm(u.nilai)}</text></g>`;
}

function panah(a: T2, b: T2, warna: string, fs: number, ns: string, k: number): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < fs * 0.6) return `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(fs * 0.45).toFixed(1)}" fill="none" stroke="${warna}" stroke-width="${1.4 * k}"${ns}/>`;
  const ux = dx / L, uy = dy / L, h = Math.min(L * 0.45, fs * 0.9), lb = h * 0.5;
  const kaki = (s: number): T2 => [b[0] - ux * h - uy * lb * s, b[1] - uy * h + ux * lb * s];
  return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${(b[0] - ux * h * 0.6).toFixed(1)}" y2="${(b[1] - uy * h * 0.6).toFixed(1)}" stroke="${warna}" stroke-width="${1.8 * k}"${ns}/>`
    + `<polygon points="${pts([b, kaki(1), kaki(-1)])}" fill="${warna}"/>`;
}

function grid(t: Tampak2D, ns: string, k: number): string {
  let s = '';
  for (const r of t.ruang) {
    const lebar = Math.max(r.u1 - r.u0, r.v1 - r.v0), step = lebar > 12000 ? 1000 : 500;
    for (let u = Math.ceil(r.u0 / step) * step; u < r.u1; u += step) s += `<line x1="${u}" y1="${r.v0}" x2="${u}" y2="${r.v1}" stroke="#e2e8f0" stroke-width="${0.6 * k}"${ns}/>`;
    for (let v = Math.ceil(r.v0 / step) * step; v < r.v1; v += step) s += `<line x1="${r.u0}" y1="${v}" x2="${r.u1}" y2="${v}" stroke="#e2e8f0" stroke-width="${0.6 * k}"${ns}/>`;
  }
  return s;
}

const tampilUkur = (u: Ukur2D, o: Opsi2D) =>
  u.jenis === 'ruang' ? o.ruang : u.jenis === 'dinding' ? o.dinding : u.jenis === 'throw' || u.jenis === 'gambar' ? o.ketSinar : true;

export function isiTampak2D(t: Tampak2D, fs: number, layar = false, o: Opsi2D = OPSI_2D_PENUH, k = 1): string {
  const ns = layar ? ' vector-effect="non-scaling-stroke"' : '', sw = (n: number) => (n * k).toFixed(2);
  let s = '';
  for (const r of t.ruang) s += `<rect x="${r.u0}" y="${r.v0}" width="${r.u1 - r.u0}" height="${r.v1 - r.v0}" fill="#ffffff" stroke="none"/>`;
  if (o.grid) s += grid(t, ns, k);
  for (const r of t.ruang) s += `<rect x="${r.u0}" y="${r.v0}" width="${r.u1 - r.u0}" height="${r.v1 - r.v0}" fill="none" stroke="#1e293b" stroke-width="${sw(1.6)}"${ns}/>`;
  if (o.sinar) for (const x of t.sinar) s += `<polygon points="${pts(x.poligon)}" fill="#fcd34d" fill-opacity="0.38" stroke="none"/>`;
  for (const b of t.bentuk) {
    const [isi, garis] = WARNA[b.jenis] ?? ['#e2e8f0', '#64748b'];
    s += `<polygon points="${pts(b.poligon)}" fill="${isi}" fill-opacity="${b.jenis === 'proyektor' ? 1 : 0.85}" stroke="${garis}" stroke-width="${sw(0.9)}"${ns}><title>${esc(b.nama)}</title></polygon>`;
  }
  for (const l of t.lensa) s += `<polygon points="${pts(l.poligon)}" fill="#0f172a" stroke="#94a3b8" stroke-width="${sw(0.6)}"${ns}/>`;
  if (o.sinar) for (const x of t.sinar) if (x.gambar.length) s += `<polygon points="${pts(x.gambar)}" fill="none" stroke="#d97706" stroke-width="${sw(1)}"${ns}/>`;
  if (o.kipas) for (const v of t.vent) s += panah(v.a, v.b, v.jenis === 'buang' ? WARNA_BUANG : WARNA_MASUK, fs, ns, k);
  if (!o.teks) return s;
  if (o.label) {
    for (const l of t.label) {
      s += `<text x="${l.p[0].toFixed(1)}" y="${l.p[1].toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${(fs * 0.85).toFixed(1)}" font-weight="600" fill="#334155"`
        + ` stroke="#fff" stroke-width="${(fs * 0.22).toFixed(1)}" paint-order="stroke" font-family="system-ui,Segoe UI,Arial,sans-serif">${esc(l.teks.slice(0, 60))}</text>`;
    }
  }
  for (const u of t.ukur) if (tampilUkur(u, o)) s += garisUkur(u, fs, ns, k);
  if (o.penggaris) for (const u of t.penggaris) s += garisUkur(u, fs, ns, k, WARNA_PENGGARIS);
  return s;
}

export function svgTampak2D(t: Tampak2D, o: Opsi2D, tinggi = '165mm'): string {
  const { u0, u1, v0, v1 } = t.batas, W = u1 - u0, H = v1 - v0, fs = Math.max(W, H) / 95;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${u0} ${v0} ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:${tinggi}">`
    + `${isiTampak2D(t, fs, false, o, Math.max(W, H) / 900)}</svg>`;
}

export const tinggiPas = ({ batas: b }: Tampak2D, lebarMm: number, maksMm: number) => `${Math.round(Math.max(60, Math.min(maksMm, (lebarMm * (b.v1 - b.v0)) / Math.max(1, b.u1 - b.u0))))}mm`;

export const legendaTampak2D = (t: Tampak2D, o: Opsi2D) => [
  o.kipas && t.vent.some(v => v.jenis === 'buang') ? `<span style="color:${WARNA_BUANG}">➜ exhaust</span>` : '',
  o.kipas && t.vent.some(v => v.jenis === 'masuk') ? `<span style="color:${WARNA_MASUK}">➜ intake</span>` : '',
  o.penggaris && o.teks && t.penggaris.length ? `<span style="color:${WARNA_PENGGARIS}">— garis ukur manual</span>` : '',
].filter(Boolean).join(' &nbsp; ');

export const namaArah = (t: Tampak2D) => ARAH_TAMPAK.find(x => x.v === t.arah)?.l ?? t.arah;

export function htmlCetakTampak2D(daftar: { t: Tampak2D; kepala: { label: string; nilai: string }[] }[], judul: string, o: Opsi2D): string {
  const halaman = daftar.map(({ t, kepala }) => {
    const baris = kepala.map(k => `<tr><td>${esc(k.label)}</td><td>: <b>${esc(k.nilai)}</b></td></tr>`).join('');
    return `<section><div class="atas"><table>${baris}</table><h1>TAMPAK ${esc(namaArah(t).toUpperCase())}<br>${esc(judul.toUpperCase())}</h1></div>`
      + `${svgTampak2D(t, o)}<p class="leg">${legendaTampak2D(t, o)}</p></section>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(judul)} - Tampak 2D</title><style>
@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:system-ui,'Segoe UI',Arial,sans-serif;color:#111}
section{page-break-after:always;break-after:page}section:last-child{page-break-after:auto;break-after:auto}
.atas{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}table{border-collapse:collapse;font-size:11px}td{padding:1px 6px 1px 0;vertical-align:top}
h1{margin:0;font-size:15px;text-align:right;letter-spacing:.02em}svg{margin-top:4mm}.leg{margin:2mm 0 0;font-size:10.5px;font-weight:600}
</style></head><body>${halaman}<script>setTimeout(function(){window.print()},300)</script></body></html>`;
}

interface SumberOpsi2D {
  sembunyiTeks: boolean; ukur: boolean; jarakDinding: boolean; sinar: boolean; teksSinar: boolean; labelProduk: boolean;
  opsiGambar: { grid: boolean; kipas: boolean; penggaris: boolean };
}
export const opsi2DDari = (k: SumberOpsi2D): Opsi2D => ({
  teks: !k.sembunyiTeks, ruang: k.ukur, dinding: k.jarakDinding, sinar: k.sinar, ketSinar: k.sinar && k.teksSinar, label: k.labelProduk,
  kipas: k.opsiGambar.kipas, grid: k.opsiGambar.grid, penggaris: k.opsiGambar.penggaris,
});
