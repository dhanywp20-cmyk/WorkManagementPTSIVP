import { esc, type Info, type Lembar, type Seksi, type SeksiGambar, type Statistik } from './lembar-cetak';

export const LEBAR_LEMBAR_SVG = 940;
const TEPI = 28, ISI = LEBAR_LEMBAR_SVG - TEPI * 2, BINGKAI = 1.5, DALAM = ISI - BINGKAI * 2, JUDUL = 31;
const HURUF = 'Segoe UI, Arial, sans-serif';
const n = (v: number) => Math.round(v * 10) / 10;

interface Gaya { uk: number; tebal?: number; jarak?: number; besar?: boolean }
interface Tulis extends Gaya { x: number; y: number; baris: string[]; warna: string; lh: number; anchor?: 'middle' | 'end'; buram?: number }

let kuas: CanvasRenderingContext2D | null | undefined;

export function lebarTeks(t: string, g: Gaya): number {
  if (kuas === undefined) {
    try { kuas = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null; } catch { kuas = null; }
  }
  const tebal = g.tebal ?? 400;
  let w: number;
  if (kuas) { kuas.font = `${tebal} ${g.uk}px ${HURUF}`; w = kuas.measureText(t).width; }
  else w = [...t].reduce((a, c) => a + (c === ' ' ? 0.28 : /[A-Z0-9MW×]/.test(c) ? 0.64 : /[il.,:;'|!]/.test(c) ? 0.27 : 0.54), 0) * g.uk * (tebal >= 700 ? 1.06 : 1);
  return w + (g.jarak ?? 0) * g.uk * t.length;
}

export function bungkus(teks: string, maks: number, g: Gaya): string[] {
  const hasil: string[] = [];
  for (const par of (g.besar ? teks.toUpperCase() : teks).split('\n')) {
    let baris = '';
    for (const kata of par.split(/\s+/).filter(Boolean)) {
      const coba = baris ? `${baris} ${kata}` : kata;
      if (lebarTeks(coba, g) <= maks) { baris = coba; continue; }
      if (baris) hasil.push(baris);
      baris = kata;
      while (baris.length > 1 && lebarTeks(baris, g) > maks) {
        let i = baris.length - 1;
        while (i > 1 && lebarTeks(baris.slice(0, i), g) > maks) i--;
        hasil.push(baris.slice(0, i)); baris = baris.slice(i);
      }
    }
    hasil.push(baris);
  }
  return hasil;
}

function tulis(o: Tulis): string {
  if (!o.baris.some(Boolean)) return '';
  const atr = [`x="${n(o.x)}"`, `y="${n(o.y + o.lh / 2 + o.uk * 0.35)}"`, `font-size="${o.uk}"`, o.tebal ? `font-weight="${o.tebal}"` : '', `fill="${o.warna}"`,
    o.anchor ? `text-anchor="${o.anchor}"` : '', o.jarak ? `letter-spacing="${n(o.jarak * o.uk)}"` : '', o.buram ? `fill-opacity="${o.buram}"` : ''].filter(Boolean).join(' ');
  const isi = o.baris.length === 1 ? esc(o.baris[0]) : o.baris.map((b, i) => `<tspan x="${n(o.x)}" dy="${i ? n(o.lh) : 0}">${esc(b)}</tspan>`).join('');
  return `<text ${atr}>${isi}</text>`;
}

const garis = (x1: number, y1: number, x2: number, y2: number, warna: string, tebal = 1) =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${warna}" stroke-width="${tebal}"/>`;

export function ukuranSvgTempel(svg: string) {
  const kepala = /<svg\b[^>]*>/.exec(svg)?.[0] ?? '';
  const vb = /viewBox="\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(kepala);
  const w = Number(/\swidth="([\d.]+)"/.exec(kepala)?.[1]) || Number(vb?.[1]) || 800;
  const h = Number(/\sheight="([\d.]+)"/.exec(kepala)?.[1]) || Number(vb?.[2]) || 400;
  return { w, h, vb: !!vb, penuh: /\swidth="100%"/.test(kepala) };
}

function tempel(svg: string, x: number, y: number, w: number, h: number) {
  const u = ukuranSvgTempel(svg);
  return svg.replace(/<svg\b[^>]*>/, k => {
    const bersih = k.replace(/\s(?:x|y|width|height|style)="[^"]*"/g, '');
    const dasar = u.vb ? bersih : bersih.replace('<svg', `<svg viewBox="0 0 ${u.w} ${u.h}"`);
    return dasar.replace('<svg', `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"`);
  });
}

interface Blok { svg: string; h: number }

function kotakInfo(daftar: Info[], x: number, y: number, w: number): Blok {
  const out: string[] = [];
  let cy = y;
  daftar.forEach((i, k) => {
    const label = bungkus(i.label, w - 28, { uk: 9.5, tebal: 700, jarak: 0.07, besar: true });
    const g = i.sorot ? { uk: 15, tebal: 800, lh: 21.8, warna: '#1d4ed8' } : { uk: 12.5, tebal: 600, lh: 18.1, warna: '#1e293b' };
    const nilai = bungkus(i.nilai || '—', w - 28, g);
    out.push(tulis({ x: x + 14, y: cy + 9, baris: label, uk: 9.5, tebal: 700, jarak: 0.07, warna: '#94a3b8', lh: 12.6 }));
    out.push(tulis({ x: x + 14, y: cy + 9 + label.length * 12.6 + 2, baris: nilai, ...g }));
    cy += 9 + label.length * 12.6 + 2 + nilai.length * g.lh + 9;
    if (k < daftar.length - 1) { out.push(garis(x, cy + 0.5, x + w, cy + 0.5, '#e2e8f0')); cy += 1; }
  });
  return { svg: out.join(''), h: cy - y };
}

function isiInfo(s: Extract<Seksi, { jenis: 'info' }>, x: number, y: number): Blok {
  if (!s.kanan?.length) return kotakInfo(s.kiri, x, y, DALAM);
  const w = DALAM / 2, kiri = kotakInfo(s.kiri, x, y, w - 0.5), kanan = kotakInfo(s.kanan, x + w + 0.5, y, w - 0.5), h = Math.max(kiri.h, kanan.h);
  return { svg: kiri.svg + kanan.svg + garis(x + w, y, x + w, y + h, '#e2e8f0'), h };
}

function lebarKolom(maks: number[], min: number[], total: number) {
  const jumlahMaks = maks.reduce((a, b) => a + b, 0);
  if (jumlahMaks <= total) return maks.map(m => m + ((total - jumlahMaks) * m) / jumlahMaks);
  const jumlahMin = min.reduce((a, b) => a + b, 0), lebih = jumlahMaks - jumlahMin;
  if (jumlahMin >= total || lebih <= 0) return min.map(m => (m * total) / Math.max(1, jumlahMin));
  return min.map((m, i) => m + ((total - jumlahMin) * (maks[i] - m)) / lebih);
}

function isiTabel(s: Extract<Seksi, { jenis: 'tabel' }>, x: number, y: number): Blok {
  const rapat = s.kepala.length >= 7, px = rapat ? 7 : 12, py = rapat ? 6 : 7;
  const gk: Gaya = { uk: 10, tebal: 700, jarak: 0.06, besar: true }, gi: Gaya = { uk: rapat ? 11 : 12 };
  const lhK = 13.3, lhI = rapat ? 14.6 : 16;
  const kolom = s.kepala.map((k, i) => {
    const sel = [lebarTeks(k.toUpperCase(), gk), ...s.isi.map(r => lebarTeks(r[i] ?? '', gi))];
    const kata = [...k.toUpperCase().split(/\s+/).map(t => lebarTeks(t, gk)), ...s.isi.flatMap(r => (r[i] ?? '').split(/\s+/).map(t => lebarTeks(t, gi)))];
    return { maks: Math.max(...sel) + px * 2 + 1, min: Math.max(...kata) + px * 2 + 1 };
  });
  const lebar = lebarKolom(kolom.map(k => k.maks), kolom.map(k => k.min), DALAM);
  const xs = lebar.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [x]);
  const out: string[] = [];
  const baris = (isi: string[], cy: number, g: Gaya, lh: number, warna: string) => {
    const sel = isi.map((t, i) => bungkus(t ?? '', lebar[i] - px * 2, g));
    const h = py * 2 + Math.max(1, ...sel.map(b => b.length)) * lh;
    sel.forEach((b, i) => {
      const kanan = s.rataKanan?.includes(i);
      out.push(tulis({ x: kanan ? xs[i + 1] - px : xs[i] + px, y: cy + py, baris: b, ...g, besar: false, warna, lh, anchor: kanan ? 'end' : undefined }));
    });
    return h;
  };
  const hk = py * 2 + Math.max(...s.kepala.map((k, i) => bungkus(k, lebar[i] - px * 2, gk).length)) * lhK;
  out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(DALAM)}" height="${n(hk)}" fill="#f8fafc"/>`);
  baris(s.kepala.map(k => k.toUpperCase()), y, gk, lhK, '#64748b');
  out.push(garis(x, y + hk + 0.5, x + DALAM, y + hk + 0.5, '#e2e8f0'));
  let cy = y + hk + 1;
  s.isi.forEach((r, k) => {
    cy += baris(r, cy, gi, lhI, '#1e293b');
    if (k < s.isi.length - 1) { out.push(garis(x, cy + 0.5, x + DALAM, cy + 0.5, '#f1f5f9')); cy += 1; }
  });
  return { svg: out.join(''), h: cy - y };
}

function blokTeks(daftar: string[], x: number, y: number, w: number, warna: string, atas: number): Blok {
  let cy = y;
  const out = daftar.map(t => {
    const b = bungkus(t, w, { uk: 11 });
    const svg = tulis({ x: x + w / 2, y: cy + atas, baris: b, uk: 11, warna, lh: 14.6, anchor: 'middle' });
    cy += atas + b.length * 14.6;
    return svg;
  });
  return { svg: out.join(''), h: cy - y };
}

function gambarBerurut(daftar: string[], x: number, y: number, w: number, jeda: number): Blok {
  let cy = y;
  const out = daftar.map((svg, i) => {
    const u = ukuranSvgTempel(svg), s = u.penuh ? w / u.w : Math.min(1, w / u.w), gw = u.w * s, gh = u.h * s;
    const hasil = tempel(svg, x + (w - gw) / 2, cy, gw, gh);
    cy += gh + (i < daftar.length - 1 ? jeda : 0);
    return hasil;
  });
  return { svg: out.join(''), h: cy - y };
}

function statistik(daftar: Statistik[], x: number, y: number): Blok {
  const w = DALAM / daftar.length;
  const isi = daftar.map((s, i) => {
    const cx = x + i * w + 12, lw = w - 24;
    const label = bungkus(s.label, lw, { uk: 9.5, tebal: 700, jarak: 0.06, besar: true }), nilai = bungkus(s.nilai, lw, { uk: 15, tebal: 800 });
    const ket = s.ket ? bungkus(s.ket, lw, { uk: 10.5 }) : [];
    const svg = tulis({ x: cx, y: y + 8, baris: label, uk: 9.5, tebal: 700, jarak: 0.06, warna: '#64748b', lh: 12.6 })
      + tulis({ x: cx, y: y + 8 + label.length * 12.6 + 2, baris: nilai, uk: 15, tebal: 800, warna: '#0f172a', lh: 20 })
      + tulis({ x: cx, y: y + 8 + label.length * 12.6 + 2 + nilai.length * 20, baris: ket, uk: 10.5, warna: '#64748b', lh: 14 });
    return { svg, h: 8 + label.length * 12.6 + 2 + nilai.length * 20 + ket.length * 14 + 8 };
  });
  const h = Math.max(...isi.map(b => b.h));
  const sekat = daftar.slice(1).map((_, i) => garis(x + (i + 1) * w, y, x + (i + 1) * w, y + h, '#e2e8f0')).join('');
  return { svg: `<rect x="${n(x)}" y="${n(y)}" width="${n(DALAM)}" height="${n(h)}" fill="#f8fafc"/>${garis(x, y + 0.5, x + DALAM, y + 0.5, '#e2e8f0')}${sekat}${isi.map(b => b.svg).join('')}`, h };
}

function isiGambar(s: SeksiGambar, x: number, y: number): Blok {
  const out: string[] = [];
  let cy = y;
  if (s.sudut) {
    const kx = x + DALAM - 14;
    out.push(tulis({ x: kx, y: cy + 10, baris: [s.sudut.label.toUpperCase()], uk: 10, tebal: 700, jarak: 0.06, warna: '#64748b', lh: 13.3, anchor: 'end' }));
    out.push(tulis({ x: kx, y: cy + 23.3, baris: [s.sudut.nilai], uk: 20, tebal: 800, warna: '#0f172a', lh: 23, anchor: 'end' }));
    out.push(tulis({ x: kx, y: cy + 46.3, baris: s.sudut.ket ? [s.sudut.ket] : [], uk: 11, warna: '#475569', lh: 14.6, anchor: 'end' }));
    cy += 46.3 + (s.sudut.ket ? 14.6 : 0);
  }
  const datar = !!(s.sudut || s.statistik?.length);
  const gb = gambarBerurut(s.svg, datar ? x : x + 14, datar ? cy : cy + 14, datar ? DALAM : DALAM - 28, 10);
  out.push(gb.svg); cy += gb.h + (datar ? 0 : 14);
  if (s.statistik?.length) { const st = statistik(s.statistik, x, cy); out.push(st.svg); cy += st.h; }
  const ket = blokTeks(s.ket ?? [], x + 14, cy - (datar ? 0 : 14), DALAM - 28, '#475569', 6);
  const awas = blokTeks(s.peringatan ?? [], x + 14, cy - (datar ? 0 : 14) + ket.h, DALAM - 28, '#b91c1c', 4);
  out.push(ket.svg, awas.svg);
  cy += ket.h + awas.h + (datar && ket.h + awas.h ? 14 : 0);
  return { svg: out.join(''), h: cy - y };
}

function bingkai(s: Seksi, y: number, i: number): Blok | null {
  const x = TEPI + BINGKAI, yi = y + BINGKAI + JUDUL;
  const isi = s.jenis === 'info' ? isiInfo(s, x, yi) : s.jenis === 'tabel' ? isiTabel(s, x, yi) : s.jenis === 'gambar' ? isiGambar(s, x, yi) : null;
  if (!isi) return null;
  const h = BINGKAI * 2 + JUDUL + isi.h, id = `lembar-seksi-${i}`;
  const judul = bungkus(s.judul, DALAM - 28, { uk: 11, tebal: 700, jarak: 0.07, besar: true })[0] ?? '';
  return {
    h,
    svg: `<clipPath id="${id}"><rect x="${TEPI}" y="${n(y)}" width="${ISI}" height="${n(h)}" rx="10"/></clipPath>`
      + `<g clip-path="url(#${id})"><rect x="${TEPI}" y="${n(y)}" width="${ISI}" height="${n(h)}" fill="#ffffff"/>`
      + `<rect x="${TEPI}" y="${n(y)}" width="${ISI}" height="${n(BINGKAI + JUDUL)}" fill="#eff6ff"/>${garis(TEPI, y + BINGKAI + JUDUL - 0.5, TEPI + ISI, y + BINGKAI + JUDUL - 0.5, '#dbeafe')}`
      + `${tulis({ x: x + 14, y: y + BINGKAI, baris: [judul], uk: 11, tebal: 700, jarak: 0.07, warna: '#1e3a8a', lh: JUDUL })}${isi.svg}</g>`
      + `<rect x="${TEPI + 0.75}" y="${n(y + 0.75)}" width="${ISI - 1.5}" height="${n(h - 1.5)}" rx="10" fill="none" stroke="#e2e8f0" stroke-width="${BINGKAI}"/>`,
  };
}

function kepala(l: Lembar, dicetak: string, y: number): Blok {
  const kanan = [['Dicetak', dicetak], ...l.kepala].filter(([, v]) => v);
  const lebarKanan = Math.max(0, ...kanan.map(([k, v]) => lebarTeks(`${k}: `, { uk: 11, tebal: 700 }) + lebarTeks(v, { uk: 11 })));
  const maksKiri = ISI - 40 - lebarKanan - 16;
  const judul = bungkus(l.judul, maksKiri, { uk: 17, tebal: 800 }), sub = bungkus(l.subjudul, maksKiri, { uk: 11.5 });
  const h = 32 + Math.max(judul.length * 22.6 + 3 + sub.length * 15.3, kanan.length * 19.25);
  const warna = l.warna ?? ['#1d4ed8', '#1e3a8a'];
  const baris = kanan.map(([k, v], i) => `<text x="${n(TEPI + ISI - 20)}" y="${n(y + 16 + i * 19.25 + 13.5)}" font-size="11" fill="#ffffff" fill-opacity="0.9" text-anchor="end">`
    + `<tspan font-weight="700">${esc(k)}:</tspan> ${esc(v)}</text>`).join('');
  return {
    h,
    svg: `<linearGradient id="lembar-kepala" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${esc(warna[0])}"/><stop offset="1" stop-color="${esc(warna[1])}"/></linearGradient>`
      + `<rect x="${TEPI}" y="${n(y)}" width="${ISI}" height="${n(h)}" rx="12" fill="url(#lembar-kepala)"/>`
      + tulis({ x: TEPI + 20, y: y + 16, baris: judul, uk: 17, tebal: 800, warna: '#ffffff', lh: 22.6 })
      + tulis({ x: TEPI + 20, y: y + 16 + judul.length * 22.6 + 3, baris: sub, uk: 11.5, warna: '#ffffff', lh: 15.3, buram: 0.88 }) + baris,
  };
}

export function svgLembar(l: Lembar): string {
  const dicetak = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const out: string[] = [];
  let y = 24;
  const k = kepala(l, dicetak, y);
  out.push(k.svg); y += k.h + 18;
  l.seksi.forEach((s, i) => {
    const b = bingkai(s, y, i);
    if (b) { out.push(b.svg); y += b.h + 14; }
  });
  if (l.catatan) {
    const c = bungkus(l.catatan, ISI - 4, { uk: 10.5 });
    out.push(tulis({ x: TEPI + 2, y: y + 4, baris: c, uk: 10.5, warna: '#64748b', lh: 16.8 }));
    y += 4 + c.length * 16.8;
  }
  if (l.tandaTangan?.length) {
    y += 24;
    l.tandaTangan.forEach((t, i) => {
      const x = TEPI + i * 248;
      out.push(garis(x, y + 0.75, x + 200, y + 0.75, '#334155', BINGKAI),
        tulis({ x, y: y + 9.5, baris: [t.label.toUpperCase()], uk: 10, tebal: 700, jarak: 0.06, warna: '#64748b', lh: 13.3 }),
        tulis({ x, y: y + 28.8, baris: [t.nama ?? ''], uk: 12.5, tebal: 800, warna: '#1e3a8a', lh: 16.6 }));
    });
    y += 45.4;
  }
  y += 18;
  out.push(garis(TEPI, y + 0.75, TEPI + ISI, y + 0.75, '#e2e8f0', BINGKAI),
    tulis({ x: TEPI, y: y + 11.5, baris: [l.kaki ?? 'IndoVisual Professional Tools — AV Solution Tools'], uk: 10, warna: '#94a3b8', lh: 13.3 }),
    tulis({ x: TEPI + ISI, y: y + 11.5, baris: [`Dicetak: ${dicetak}`], uk: 10, warna: '#94a3b8', lh: 13.3, anchor: 'end' }));
  const H = Math.ceil(y + 11.5 + 13.3 + 24), W = LEBAR_LEMBAR_SVG;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<rect width="${W}" height="${H}" fill="#ffffff"/><g font-family="${HURUF}">${out.join('')}</g></svg>`;
}
