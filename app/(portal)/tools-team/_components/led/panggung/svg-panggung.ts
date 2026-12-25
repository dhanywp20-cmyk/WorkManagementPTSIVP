import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { esc } from '@/lib/dokumen/lembar-cetak';
import { type KotakLayar, type Panggung, SILUET, TINGGI_ORANG, teksUkur } from './geometri';

export type KontenPanggung = 'contoh' | 'grid';
export interface OpsiGambar { penggaris: boolean; satuan: 'm' | 'ft'; konten: KontenPanggung; orang: boolean }
export interface LabelLangkah { x: number; y: number; nilai: string; sub: string }

const n = (v: number) => Math.round(v * 10) / 10;
const HURUF = HURUF_GAMBAR;
const garis = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;

function garisUkur(x1: number, y1: number, x2: number, y2: number) {
  const t = 5;
  const ujung = Math.abs(x1 - x2) < 0.5
    ? garis(x1 - t, y1, x1 + t, y1) + garis(x2 - t, y2, x2 + t, y2)
    : garis(x1, y1 - t, x1, y1 + t) + garis(x2, y2 - t, x2, y2 + t);
  return `<g stroke="#64748b" stroke-width="1">${garis(x1, y1, x2, y2)}${ujung}</g>`;
}

function labelUkur(x: number, y: number, teks: string, putar = false, t = 1) {
  const w = (teks.length * 6.2 + 10) * t;
  return `<g transform="translate(${n(x)} ${n(y)})${putar ? ' rotate(-90)' : ''}"><rect x="${n(-w / 2)}" y="${n(-9 * t)}" width="${n(w)}" height="${n(18 * t)}" rx="4" fill="#f8fafc"/>`
    + `<text y="${n(4 * t)}" text-anchor="middle" font-size="${n(11.5 * t)}" fill="#334155" font-family="${HURUF}">${esc(teks)}</text></g>`;
}

function isiLayar(k: KotakLayar, id: string, konten: KontenPanggung) {
  const kotak = (isi: string) => `<rect x="${n(k.x)}" y="${n(k.y)}" width="${n(k.w)}" height="${n(k.h)}" ${isi}/>`;
  const dasar = konten === 'contoh' ? ['dasar', 'merah', 'sian'].map(g => kotak(`fill="url(#${id}-${g})"`)).join('') : kotak('fill="#0f172a"');
  let kisi = '';
  if (k.kolom <= 90 && k.baris <= 90) {
    const v = Array.from({ length: k.kolom - 1 }, (_, i) => { const x = k.x + ((i + 1) * k.w) / k.kolom; return garis(x, k.y, x, k.y + k.h); });
    const h = Array.from({ length: k.baris - 1 }, (_, i) => { const y = k.y + ((i + 1) * k.h) / k.baris; return garis(k.x, y, k.x + k.w, y); });
    kisi = `<g stroke="${konten === 'grid' ? '#475569' : '#ffffff'}" stroke-opacity="${konten === 'grid' ? 0.9 : 0.42}" stroke-width="${k.w / k.kolom > 14 ? 1 : 0.6}">${v.join('')}${h.join('')}</g>`;
  }
  return `<g>${dasar}${kisi}${kotak('fill="none" stroke="#0f172a" stroke-width="2"')}</g>`;
}

function kotakLangkah(l: LabelLangkah) {
  const w = Math.max(76, Math.max(l.nilai.length * 7.4, l.sub.length * 5.8) + 18);
  return `<g transform="translate(${n(l.x)} ${n(l.y)})"><rect x="${n(-w / 2)}" y="-18" width="${n(w)}" height="36" rx="7" fill="#ffffff" stroke="#cbd5e1"/>`
    + `<text y="-2" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a" font-family="${HURUF}">${esc(l.nilai)}</text>`
    + `<text y="12" text-anchor="middle" font-size="10" fill="#64748b" font-family="${HURUF}">${esc(l.sub)}</text></g>`;
}

export function isiPanggung(p: Panggung, o: OpsiGambar, id: string, diagonal: string, multi: boolean, langkah: LabelLangkah[] = []): string {
  const { dinding: d, kotak, orang, X, Y } = p;
  const u = kotak[0], lantai = Y(0), xTinggi = p.xTinggi, elev = lantai - (u.y + u.h), ko = (orang.s * TINGGI_ORANG) / 170, t = p.huruf;
  const stop = (o: number, c: string, a?: number) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`;
  const defs = `<defs><linearGradient id="${id}-dasar" x1="0" y1="0" x2="1" y2="1">${stop(0, '#0b1a4a')}${stop(0.45, '#1e40af')}${stop(1, '#0e7490')}</linearGradient>`
    + `<radialGradient id="${id}-merah" cx="0.72" cy="0.32" r="0.5">${stop(0, '#f472b6', 0.75)}${stop(1, '#f472b6', 0)}</radialGradient>`
    + `<radialGradient id="${id}-sian" cx="0.22" cy="0.78" r="0.55">${stop(0, '#38bdf8', 0.7)}${stop(1, '#38bdf8', 0)}</radialGradient>`
    + `<linearGradient id="${id}-dinding" x1="0" y1="0" x2="0" y2="1">${stop(0, '#e2e8f0')}${stop(1, '#d5dde8')}</linearGradient></defs>`;
  const bagian = [
    defs,
    `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(d.w)}" height="${n(d.h)}" fill="url(#${id}-dinding)"/>`,
    `<g stroke="#94a3b8" stroke-width="1.5">${garis(X(-1.5), lantai, d.x + d.w + 20, lantai)}</g>`,
    o.penggaris
      ? `<g stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3 3">${garis(u.x, u.y, u.x, p.garisAtas - 8)}${garis(u.x + u.w, u.y, u.x + u.w, p.garisAtas - 8)}${garis(u.x + u.w, u.y, xTinggi + 8, u.y)}${garis(u.x + u.w, u.y + u.h, xTinggi + 8, u.y + u.h)}</g>`
      : '',
    ...kotak.map(k => isiLayar(k, id, o.konten)),
    multi ? kotak.map(k => `<text x="${n(k.x + 4)}" y="${n(k.y - 6 * t)}" font-size="${n(11 * t)}" font-weight="700" fill="#1e3a8a" font-family="${HURUF}">${esc(k.nama)}</text>`).join('') : '',
  ];
  if (o.penggaris) {
    bagian.push(
      `<g stroke="#ffffff" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="6 4">${garis(u.x, u.y + u.h, u.x + u.w, u.y)}</g>`,
      `<text x="${n(X(-1.5))}" y="${n(22 * t)}" font-size="${n(13 * t)}" fill="#0f172a" font-family="${HURUF}">Diagonal: <tspan font-weight="700">${esc(diagonal)}</tspan></text>`,
      garisUkur(u.x, p.garisAtas, u.x + u.w, p.garisAtas), garisUkur(xTinggi, u.y, xTinggi, u.y + u.h),
      garisUkur(d.x - 16, d.y, d.x - 16, lantai), labelUkur(d.x - 16, d.y + d.h / 2, teksUkur(p.dindingH, o.satuan), true, t),
      garisUkur(d.x, lantai + 26 * t, d.x + d.w, lantai + 26 * t), labelUkur(d.x + d.w / 2, lantai + 26 * t, `Dinding ${teksUkur(p.dindingW, o.satuan)}`, false, t),
      elev > 18 * t ? garisUkur(u.x + 14, u.y + u.h, u.x + 14, lantai) + labelUkur(u.x + 14, (u.y + u.h + lantai) / 2, teksUkur((lantai - u.y - u.h) / p.s, o.satuan), true, t) : '',
    );
  }
  if (o.orang) {
    bagian.push(`<g transform="translate(${n(orang.x)} ${n(lantai - 170 * ko)}) scale(${ko})" fill="#a8b3c2"><circle cx="0" cy="10" r="10"/><path d="${SILUET}"/></g>`
      + `<text x="${n(p.kompak ? Math.max(orang.x, 56) : orang.x)}" y="${n(lantai + 44 * t)}" text-anchor="middle" font-size="${n(10.5 * t)}" fill="#64748b" font-family="${HURUF}">*Orang ${Math.round(TINGGI_ORANG * 100)} cm</text>`);
  }
  bagian.push(...langkah.map(kotakLangkah));
  return bagian.join('');
}

export function svgPanggung(p: Panggung, o: OpsiGambar, diagonal: string, multi: boolean, langkah: LabelLangkah[] = []): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.vbW} ${n(p.vbH)}" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="Gambar dinding dan layar LED">${isiPanggung(p, o, 'pg', diagonal, multi, langkah)}</svg>`;
}
