import { ARAH_TAMPAK, type Tampak2D, type Ukur2D } from '../inti';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
const pts = (pg: [number, number][]) => pg.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
export const angkaMm = (v: number) => `${Math.round(v).toLocaleString('id-ID')} mm`;

export const WARNA_UKUR = '#dc2626';
const WARNA: Partial<Record<string, [string, string]>> = {
  proyektor: ['#3f3f46', '#18181b'], layar: ['#ffffff', '#334155'], bidang: ['#f8fafc', '#475569'],
};

/** Garis ukur: kaki ukur, garis utama, batang ujung tegak lurus, angka mm di tengah (seperti gambar kerja). */
function garisUkur(u: Ukur2D, fs: number, ns: string, k: number): string {
  const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
  const a = [u.a[0] + n[0] * u.geser, u.a[1] + n[1] * u.geser], b = [u.b[0] + n[0] * u.geser, u.b[1] + n[1] * u.geser];
  const t = fs * 0.45, w = (u.tebal ? 1.6 : 1.1) * k;
  const ln = (p: number[], q: number[], lebar = w) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${WARNA_UKUR}" stroke-width="${lebar}"${ns}/>`;
  let s = '';
  if (Math.abs(u.geser) > 1) s += ln(u.a, a, 0.7 * k) + ln(u.b, b, 0.7 * k);
  s += ln(a, b);
  for (const p of [a, b]) s += ln([p[0] - n[0] * t, p[1] - n[1] * t], [p[0] + n[0] * t, p[1] + n[1] * t]);
  let sudut = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  if (sudut > 90.5 || sudut < -89.5) sudut += 180;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ukuran = u.tebal ? fs * 1.25 : fs;
  return `${s}<g transform="translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${sudut.toFixed(2)})"><text y="${(-ukuran * 0.35).toFixed(1)}" text-anchor="middle" font-size="${ukuran.toFixed(1)}" font-weight="700" fill="${WARNA_UKUR}" stroke="#fff" stroke-width="${(ukuran * 0.25).toFixed(1)}" paint-order="stroke" font-family="system-ui,Segoe UI,Arial,sans-serif">${angkaMm(u.nilai)}</text></g>`;
}

/**
 * Isi gambar 2D sebagai SVG (satuan mm). `fs` = tinggi huruf ukur (mm), `layar` = garis tidak ikut membesar saat zoom.
 * Dipakai di kanvas 2D (dalam <g> yang di-zoom) dan lembar cetak.
 */
export function isiTampak2D(t: Tampak2D, fs: number, layar = false, ukur = true, k = 1): string {
  const ns = layar ? ' vector-effect="non-scaling-stroke"' : '', sw = (n: number) => (n * k).toFixed(2);
  let s = '';
  for (const k of t.ruang) s += `<rect x="${k.u0}" y="${k.v0}" width="${k.u1 - k.u0}" height="${k.v1 - k.v0}" fill="#ffffff" stroke="#1e293b" stroke-width="${sw(1.6)}"${ns}/>`;
  for (const x of t.sinar) s += `<polygon points="${pts(x.poligon)}" fill="#fcd34d" fill-opacity="0.38" stroke="none"/>`;
  for (const b of t.bentuk) {
    const [isi, garis] = WARNA[b.jenis] ?? ['#e2e8f0', '#64748b'];
    s += `<polygon points="${pts(b.poligon)}" fill="${isi}" fill-opacity="${b.jenis === 'proyektor' ? 1 : 0.85}" stroke="${garis}" stroke-width="${sw(0.9)}"${ns}><title>${esc(b.nama)}</title></polygon>`;
  }
  for (const x of t.sinar) s += `<polygon points="${pts(x.gambar)}" fill="none" stroke="#d97706" stroke-width="${sw(1)}"${ns}/>`;
  if (ukur) for (const u of t.ukur) s += garisUkur(u, fs, ns, k);
  return s;
}

/** Lembar cetak A4 landscape: kepala ringkas kiri atas + judul kanan atas + gambar (tanpa tulisan lain). */
export function htmlCetakTampak2D(t: Tampak2D, kepala: { label: string; nilai: string }[], judul: string): string {
  const { u0, u1, v0, v1 } = t.batas, W = u1 - u0, H = v1 - v0, fs = Math.max(W, H) / 95;
  const nama = ARAH_TAMPAK.find(x => x.v === t.arah)?.l ?? t.arah;
  const baris = kepala.map(k => `<tr><td>${esc(k.label)}</td><td>: <b>${esc(k.nilai)}</b></td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(judul)} - Tampak ${esc(nama)}</title><style>
@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:system-ui,'Segoe UI',Arial,sans-serif;color:#111}
.atas{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}table{border-collapse:collapse;font-size:11px}td{padding:1px 6px 1px 0;vertical-align:top}
h1{margin:0;font-size:15px;text-align:right;letter-spacing:.02em}svg{display:block;width:100%;height:165mm;margin-top:4mm}
</style></head><body><div class="atas"><table>${baris}</table><h1>TAMPAK ${esc(nama.toUpperCase())}<br>${esc(judul.toUpperCase())}</h1></div>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${u0} ${v0} ${W} ${H}" preserveAspectRatio="xMidYMid meet">${isiTampak2D(t, fs, false, true, Math.max(W, H) / 900)}</svg>
<script>setTimeout(function(){window.print()},300)</script></body></html>`;
}
