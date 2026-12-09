import { ARAH_TAMPAK, type T2, type Tampak2D, type Ukur2D } from '../inti';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
const pts = (pg: T2[]) => pg.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
export const angkaMm = (v: number) => `${Math.round(v).toLocaleString('id-ID')} mm`;

export const WARNA_UKUR = '#dc2626', WARNA_PENGGARIS = '#2563eb', WARNA_BUANG = '#ea580c', WARNA_MASUK = '#0284c7', WARNA_TERANG = '#c026d3';
const URUT_UKUR = ['ruang', 'throw', 'gambar', 'dinding'], WAJIB = ['ruang', 'throw'];
const WARNA: Partial<Record<string, [string, string]>> = {
  proyektor: ['#3f3f46', '#18181b'], layar: ['#ffffff', '#334155'], bidang: ['#f8fafc', '#475569'],
};

export interface Opsi2D { teks: boolean; ruang: boolean; dinding: boolean; sinar: boolean; ketSinar: boolean; label: boolean; kipas: boolean; grid: boolean; penggaris: boolean }
export const OPSI_2D_PENUH: Opsi2D = { teks: true, ruang: true, dinding: true, sinar: true, ketSinar: true, label: false, kipas: true, grid: false, penggaris: true };

type Kotak = [number, number, number, number];
const tumpang = (a: Kotak, b: Kotak) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const lebarTeks = (teks: string, ukuran: number) => teks.length * ukuran * 0.56;
function kotakPutar(m: number[], sudut: number, x0: number, x1: number, y0: number, y1: number): Kotak {
  const r = (sudut * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const t = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [m[0] + x * c - y * s, m[1] + x * s + y * c]);
  return [Math.min(...t.map(p => p[0])), Math.min(...t.map(p => p[1])), Math.max(...t.map(p => p[0])), Math.max(...t.map(p => p[1]))];
}

function garisUkur(u: Ukur2D, fs: number, ns: string, k: number, terpakai: Kotak[], wajib: boolean, warna = WARNA_UKUR): string {
  const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const a = [u.a[0] + n[0] * u.geser, u.a[1] + n[1] * u.geser], b = [u.b[0] + n[0] * u.geser, u.b[1] + n[1] * u.geser];
  let sudut = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  if (sudut > 90.5 || sudut < -89.5) sudut += 180;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ukuran = u.tebal ? fs * 1.25 : fs, teks = `${u.awalan ?? ''}${angkaMm(u.nilai)}`, w = lebarTeks(teks, ukuran);
  const geserTeks = L > w * 1.8 ? [0, L * 0.28, -L * 0.28] : [0];
  const sisi = [{ y: -ukuran * 0.35, y0: -ukuran * 1.1, y1: -ukuran * 0.2 }, { y: ukuran * 0.95, y0: ukuran * 0.2, y1: ukuran * 1.1 }];
  let pilih: { x: number; y: number; kotak: Kotak } | null = null;
  for (const sd of sisi) for (const x of geserTeks) {
    const kotak = kotakPutar(m, sudut, x - w / 2, x + w / 2, sd.y0, sd.y1);
    if (!pilih && !terpakai.some(o => tumpang(o, kotak))) pilih = { x, y: sd.y, kotak };
  }
  if (!pilih && !wajib) return '';
  pilih ??= { x: 0, y: sisi[0].y, kotak: kotakPutar(m, sudut, -w / 2, w / 2, sisi[0].y0, sisi[0].y1) };
  terpakai.push(pilih.kotak);
  const t = fs * 0.45, lebarGaris = (u.tebal ? 1.6 : 1.1) * k;
  const ln = (p: number[], q: number[], lebar = lebarGaris) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${warna}" stroke-width="${lebar}"${ns}/>`;
  let s = '';
  if (Math.abs(u.geser) > 1) s += ln(u.a, a, 0.7 * k) + ln(u.b, b, 0.7 * k);
  s += ln(a, b);
  for (const p of [a, b]) s += ln([p[0] - n[0] * t, p[1] - n[1] * t], [p[0] + n[0] * t, p[1] + n[1] * t]);
  const posisi = `translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${sudut.toFixed(2)})`;
  const gaya = `font-size="${ukuran.toFixed(1)}" font-weight="700" fill="${warna}" stroke="#fff" stroke-width="${(ukuran * 0.25).toFixed(1)}"`;
  return `${s}<g transform="${posisi}"><text x="${pilih.x.toFixed(1)}" y="${pilih.y.toFixed(1)}" text-anchor="middle" ${gaya}`
    + ` paint-order="stroke" font-family="system-ui,Segoe UI,Arial,sans-serif">${esc(teks)}</text></g>`;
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
  if (o.sinar) for (const [a, b] of t.sinar.flatMap(x => x.terang ?? [])) s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${WARNA_TERANG}" stroke-width="${sw(3.2)}" stroke-linecap="round"${ns}/>`;
  const putus = layar ? '5 4' : `${(7 * k).toFixed(1)} ${(5 * k).toFixed(1)}`;
  for (const [a, b] of t.bantu ?? []) s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#94a3b8" stroke-width="${sw(0.8)}" stroke-dasharray="${putus}"${ns}/>`;
  if (o.kipas) for (const v of t.vent) s += panah(v.a, v.b, v.jenis === 'buang' ? WARNA_BUANG : WARNA_MASUK, fs, ns, k);
  if (!o.teks) return s;
  const terpakai: Kotak[] = [], urut = (u: Ukur2D) => URUT_UKUR.indexOf(u.jenis ?? 'dinding');
  for (const u of [...t.ukur].filter(u => tampilUkur(u, o)).sort((a, b) => urut(a) - urut(b))) s += garisUkur(u, fs, ns, k, terpakai, WAJIB.includes(u.jenis ?? 'dinding'));
  if (o.penggaris) for (const u of t.penggaris) s += garisUkur(u, fs, ns, k, terpakai, true, WARNA_PENGGARIS);
  if (o.label) {
    const ukuran = fs * 0.85, h = ukuran * 1.2;
    for (const l of t.label) {
      const teks = l.teks.slice(0, 60), w = lebarTeks(teks, ukuran) * 0.95, x0 = l.rata === 'start' ? l.p[0] : l.rata === 'end' ? l.p[0] - w : l.p[0] - w / 2;
      const kotak: Kotak = [x0, l.p[1] - h / 2, x0 + w, l.p[1] + h / 2];
      if (terpakai.some(q => tumpang(q, kotak))) continue;
      terpakai.push(kotak);
      s += `<text x="${l.p[0].toFixed(1)}" y="${l.p[1].toFixed(1)}" text-anchor="${l.rata ?? 'middle'}" dominant-baseline="middle" font-size="${ukuran.toFixed(1)}" font-weight="600" fill="#334155"`
        + ` stroke="#fff" stroke-width="${(fs * 0.22).toFixed(1)}" paint-order="stroke" font-family="system-ui,Segoe UI,Arial,sans-serif">${esc(teks)}</text>`;
    }
  }
  return s;
}

export function svgTampak2D(t: Tampak2D, o: Opsi2D, tinggi = '165mm'): string {
  const { u0, u1, v0, v1 } = t.batas, W = u1 - u0, H = v1 - v0, fs = Math.max(W, H) / 95;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${u0} ${v0} ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:${tinggi}">`
    + `${isiTampak2D(t, fs, false, o, Math.max(W, H) / 900)}</svg>`;
}

export const tinggiPas = ({ batas: b }: Tampak2D, lebarMm: number, maksMm: number) => `${Math.round(Math.max(60, Math.min(maksMm, (lebarMm * (b.v1 - b.v0)) / Math.max(1, b.u1 - b.u0))))}mm`;

export const legendaTampak2D = (t: Tampak2D, o: Opsi2D) => [
  o.sinar && t.sinar.some(x => x.terang?.length) ? `<span style="color:${WARNA_TERANG}">▬ bagian dinding / lantai yang terkena gambar</span>` : '',
  o.teks && o.ketSinar && t.ukur.some(u => u.awalan) ? `<span style="color:${WARNA_UKUR}">L = jarak lempar lensa ke bidang gambar</span>` : '',
  o.kipas && t.vent.some(v => v.jenis === 'buang') ? `<span style="color:${WARNA_BUANG}">➜ exhaust</span>` : '',
  o.kipas && t.vent.some(v => v.jenis === 'masuk') ? `<span style="color:${WARNA_MASUK}">➜ intake</span>` : '',
  o.penggaris && o.teks && t.penggaris.length ? `<span style="color:${WARNA_PENGGARIS}">— garis ukur manual</span>` : '',
].filter(Boolean).join(' &nbsp; ');

export const namaArah = (t: Tampak2D) => t.judul ?? `Tampak ${(ARAH_TAMPAK.find(x => x.v === t.arah)?.l ?? t.arah).toLowerCase()}`;

export function htmlCetakTampak2D(daftar: { t: Tampak2D; kepala: { label: string; nilai: string }[] }[], judul: string, o: Opsi2D): string {
  const halaman = daftar.map(({ t, kepala }) => {
    const baris = kepala.map(k => `<tr><td>${esc(k.label)}</td><td>: <b>${esc(k.nilai)}</b></td></tr>`).join('');
    return `<section><div class="atas"><table>${baris}</table><h1>${esc(namaArah(t).toUpperCase())}<br>${esc(judul.toUpperCase())}</h1></div>`
      + `${svgTampak2D(t, o)}<p class="leg">${legendaTampak2D(t, o)}</p></section>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(judul)} - Gambar 2D</title><style>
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
