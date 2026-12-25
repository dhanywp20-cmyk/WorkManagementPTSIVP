import type PptxGenJS from 'pptxgenjs';
import { type KartuBanding, LABEL, type NilaiSpek, potongTebal, teksNilai } from './inti';

type Dek = PptxGenJS;
type Sel = PptxGenJS.TableCell;
export type KelasPptx = new () => Dek;

const W = {
  navy: '0A1F38', eyebrow: '7FD0FF', putih: 'FFFFFF', pengantar: 'C6D6E6', merah: 'C80F2D', merahTeks: 'A80F28', judul: '14202C', label: '253444',
  isi: '1C2733', abu: 'A4ACB8', hijau: '16803C', kepalaSpek: '131F2B', kepalaLain: '3A4656', zebra: 'F4F6F9', unggul0: 'FDF0F2', unggul1: 'FBE6E8',
  garis: 'E6E9ED', lencana: '163B5D', kartuUnggul: 'FDF4F6', tepiUnggul: 'EFD3D8', kartuLain: 'F6F9FB', tepiLain: 'E1E6EB', bilahLain: '9AA5B1',
  merekLain: '8B93A0', ketKartu: '4C5867', ringkasLatar: 'FFF8F8', ringkasTeks: '33404D', sorotTeks: '47535F', rekomMerah: 'FF8A9B', catatan: '9AA4B0', cek: 'B45309',
};
const HURUF = 'Arial', LEBAR = 13.333, ML = 0.5, CW = LEBAR - ML * 2, ATAS_TABEL = 1.1, BAWAH = 6.9;
const MASTER = 'BANDING';
const TEPI_BAWAH: [PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps] = [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: W.garis }, { type: 'none' }];

export function barisTeks(s: string, lebarIn: number, pt: number): number {
  const muat = Math.max(4, Math.floor((Math.max(0.3, lebarIn) * 72) / (pt * 0.5)));
  return s.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / muat)), 0);
}

const tinggiBaris = (teks: string[], lebar: number[], pt: number) => Math.max(...teks.map((t, i) => barisTeks(t, lebar[i] - 0.2, pt))) * ((pt * 1.22) / 72) + 0.14;

const kaya = (s: string, warna: string, warnaTebal = warna): PptxGenJS.TextProps[] =>
  potongTebal(s).map(p => ({ text: p.t, options: { bold: p.tebal, color: p.tebal ? warnaTebal : warna } }));

function selNilai(n: NilaiSpek, kolom: number, k: KartuBanding): Sel[] {
  const t = teksNilai(n, k.bahasa);
  if (n.status === 'tidak-disebut') return [{ text: t, options: { italic: true, color: W.abu } }];
  if (n.status === 'cek') return [{ text: t, options: { color: W.cek } }];
  if (n.unggul) return [{ text: t, options: { bold: true, color: kolom === 0 ? W.merahTeks : W.isi } }, { text: ' ✓', options: { bold: true, color: W.hijau } }];
  return [{ text: t, options: { color: W.isi } }];
}

function slideJudul(dek: Dek, k: KartuBanding) {
  const s = dek.addSlide({ masterName: MASTER });
  const L = LABEL[k.bahasa];
  const wTeks = CW - 0.7, wPengantar = CW - 1.5;
  const hJudul = Math.min(1.4, barisTeks(k.judul, wTeks, 26) * 0.44);
  const hPengantar = k.pengantar ? Math.min(1.3, barisTeks(k.pengantar, wPengantar, 12.5) * 0.215) : 0;
  const hHeader = 0.5 + hJudul + (hPengantar ? 0.12 + hPengantar : 0) + 0.25;
  s.addShape('rect', { x: ML, y: 0.4, w: CW, h: hHeader, fill: { color: W.navy }, line: { color: W.navy } });
  s.addText(k.kategori.toUpperCase(), { x: ML + 0.35, y: 0.55, w: wTeks, h: 0.3, fontFace: HURUF, fontSize: 11, bold: true, color: W.eyebrow, charSpacing: 1, margin: 0 });
  s.addText(k.judul, { x: ML + 0.35, y: 0.9, w: wTeks, h: hJudul, fontFace: HURUF, fontSize: 26, bold: true, color: W.putih, valign: 'top', fit: 'shrink', margin: 0 });
  if (k.pengantar) s.addText(k.pengantar, { x: ML + 0.35, y: 0.9 + hJudul + 0.12, w: wPengantar, h: hPengantar, fontFace: HURUF, fontSize: 12.5, color: W.pengantar, valign: 'top', fit: 'shrink', margin: 0 });
  const n = k.produk.length, jarak = 0.2, wK = (CW - jarak * (n - 1)) / n, y = 0.4 + hHeader + 0.3, pad = 0.25;
  const hJudulKartu = Math.max(...k.produk.map(p => barisTeks(p.judulKartu || p.nama, wK - pad * 2, 17))) * 0.31;
  const hKet = Math.max(...k.produk.map(p => (p.deskripsi ? barisTeks(p.deskripsi, wK - pad * 2, 12) * 0.215 : 0)));
  const lebarPil = k.bahasa === 'id' ? 1.85 : 1.45;
  const lebarMerek = (s0: string) => (s0.length * (11 * 0.68 + 1)) / 72;
  const geser = lebarMerek(k.produk[0]?.merek ?? '') <= wK - pad * 2 - lebarPil - 0.1 ? 0 : 0.42;
  const yJudul = y + 0.7 + geser;
  const hK = Math.min(BAWAH - y, Math.max(1.8, 0.7 + geser + hJudulKartu + (hKet ? 0.15 + hKet : 0) + 0.3));
  k.produk.forEach((p, i) => {
    const x = ML + i * (wK + jarak), unggul = i === 0;
    s.addShape('rect', { x, y, w: wK, h: hK, fill: { color: unggul ? W.kartuUnggul : W.kartuLain }, line: { color: unggul ? W.tepiUnggul : W.tepiLain, width: 0.75 } });
    s.addShape('rect', { x, y, w: wK, h: 0.07, fill: { color: unggul ? W.merah : W.bilahLain }, line: { color: unggul ? W.merah : W.bilahLain } });
    s.addText(p.merek.toUpperCase(), {
      x: x + pad, y: y + 0.25 + geser, w: wK - pad * 2 - (unggul && !geser ? lebarPil + 0.1 : 0), h: 0.32,
      fontFace: HURUF, fontSize: 11, bold: true, color: unggul ? W.merah : W.merekLain, charSpacing: 1, margin: 0, fit: 'shrink',
    });
    if (unggul) {
      s.addText(L.rekomendasiPil, { shape: 'roundRect', rectRadius: 0.16, x: geser ? x + pad : x + wK - pad - lebarPil, y: y + 0.24, w: lebarPil, h: 0.32, fill: { color: W.merah },
        fontFace: HURUF, fontSize: 9, bold: true, color: W.putih, align: 'center', valign: 'middle', margin: 0 });
    }
    s.addText(p.judulKartu || p.nama, { x: x + pad, y: yJudul, w: wK - pad * 2, h: hJudulKartu, fontFace: HURUF, fontSize: 17, bold: true, color: W.judul, valign: 'top', fit: 'shrink', margin: 0 });
    if (p.deskripsi) {
      const yKet = yJudul + hJudulKartu + 0.15;
      s.addText(p.deskripsi, { x: x + pad, y: yKet, w: wK - pad * 2, h: Math.max(0.3, y + hK - 0.2 - yKet), fontFace: HURUF, fontSize: 12, color: W.ketKartu, valign: 'top', fit: 'shrink', margin: 0 });
    }
  });
}

export function potongBaris(tinggi: number[], ruang: number): number[][] {
  const hasil: number[][] = [];
  let kini: number[] = [], isi = 0;
  tinggi.forEach((h, i) => {
    if (kini.length && isi + h > ruang) { hasil.push(kini); kini = []; isi = 0; }
    kini.push(i); isi += h;
  });
  if (kini.length) hasil.push(kini);
  return hasil;
}

function slideSpek(dek: Dek, k: KartuBanding) {
  const L = LABEL[k.bahasa], n = k.produk.length;
  const wSpek = CW * 0.28, wNilai = (CW - wSpek) / n, lebar = [wSpek, ...Array<number>(n).fill(wNilai)];
  const kepalaTeks = [L.spesifikasi, ...k.produk.map(p => p.nama.toUpperCase())];
  const hKepala = tinggiBaris(kepalaTeks, lebar, 10.5);
  const kepala: Sel[] = kepalaTeks.map((t, j) => ({
    text: t, options: { bold: true, color: W.putih, fontSize: 10.5, valign: 'middle', fill: { color: j === 0 ? W.kepalaSpek : j === 1 ? W.merah : W.kepalaLain } },
  }));
  k.bagian.forEach((bg, bi) => {
    const tinggi = bg.baris.map(r => tinggiBaris([r.spesifikasi, ...r.nilai.map(v => teksNilai(v, k.bahasa) + (v.unggul ? ' ✓' : ''))], lebar, 11));
    potongBaris(tinggi, BAWAH - ATAS_TABEL - hKepala).forEach((idx, hal) => {
      const s = dek.addSlide({ masterName: MASTER });
      s.addText(String(bi + 1), { shape: 'roundRect', rectRadius: 0.06, x: ML, y: 0.45, w: 0.4, h: 0.4, fill: { color: W.lencana }, fontFace: HURUF, fontSize: 13, bold: true, color: W.putih, align: 'center', valign: 'middle', margin: 0 });
      s.addText(`${bg.judul}${hal ? (k.bahasa === 'id' ? ' (lanjutan)' : ' (continued)') : ''}`, {
        x: ML + 0.55, y: 0.42, w: CW - 0.55, h: 0.46, fontFace: HURUF, fontSize: 20, bold: true, color: W.judul, valign: 'middle',
        margin: 0, fit: 'shrink',
      });
      const isi: PptxGenJS.TableRow[] = idx.map((i, urut) => {
        const r = bg.baris[i], genap = urut % 2 === 1, latar = genap ? W.zebra : W.putih;
        return [
          { text: r.spesifikasi, options: { bold: true, color: W.label, fill: { color: latar } } },
          ...r.nilai.slice(0, n).map((v, j) => ({ text: selNilai(v, j, k), options: { fill: { color: j === 0 ? (genap ? W.unggul1 : W.unggul0) : latar } } })),
        ];
      });
      s.addTable([kepala, ...isi], { x: ML, y: ATAS_TABEL, w: CW, colW: lebar, fontFace: HURUF, fontSize: 11, valign: 'top', margin: [0.06, 0.1, 0.06, 0.1], border: TEPI_BAWAH });
    });
  });
}

function slideRingkasan(dek: Dek, k: KartuBanding) {
  const L = LABEL[k.bahasa];
  const s = dek.addSlide({ masterName: MASTER });
  const x = ML + 0.3, w = CW - 0.6;
  s.addShape('rect', { x: ML, y: 0.4, w: CW, h: 6.5, fill: { color: W.ringkasLatar }, line: { color: W.merah, width: 1.5 } });
  s.addText(L.ringkasan, { x, y: 0.6, w, h: 0.5, fontFace: HURUF, fontSize: 22, bold: true, color: W.merahTeks, margin: 0 });
  let y = 1.25;
  const hRingkas = Math.min(2.2, barisTeks(k.ringkasan, w, 13) * 0.218 + 0.08);
  s.addText(kaya(k.ringkasan, W.ringkasTeks), { x, y, w, h: hRingkas, fontFace: HURUF, fontSize: 13, valign: 'top', fit: 'shrink', margin: 0 });
  y += hRingkas + 0.2;
  const ns = k.sorotan.length;
  if (ns) {
    const jarak = 0.18, wS = (w - jarak * (ns - 1)) / ns;
    const hS = Math.min(1.9, Math.max(...k.sorotan.map(t => barisTeks(t.judul, wS - 0.3, 12) * 0.2 + barisTeks(t.teks, wS - 0.3, 11) * 0.185)) + 0.3);
    k.sorotan.forEach((t, i) => {
      s.addText([{ text: t.judul, options: { bold: true, color: W.merahTeks, fontSize: 12, breakLine: true } }, { text: t.teks, options: { color: W.sorotTeks, fontSize: 11 } }], {
        x: x + i * (wS + jarak), y, w: wS, h: hS, fill: { color: W.putih }, line: { color: W.tepiUnggul, width: 0.75 }, fontFace: HURUF, valign: 'top', margin: [8, 10, 8, 10], fit: 'shrink',
      });
    });
    y += hS + 0.2;
  }
  const hRekom = Math.min(1.6, barisTeks(`${L.rekomendasi} ${k.rekomendasi}`, w - 0.4, 13) * 0.24 + 0.3);
  s.addText([{ text: `${L.rekomendasi} `, options: { bold: true, color: W.rekomMerah } }, ...kaya(k.rekomendasi, W.putih, W.rekomMerah)], {
    x, y, w, h: hRekom, fill: { color: W.kepalaSpek }, fontFace: HURUF, fontSize: 13, valign: 'middle', margin: [10, 14, 10, 14], fit: 'shrink',
  });
  y += hRekom + 0.15;
  if (k.catatan) s.addText(`${L.catatan} ${k.catatan}`, { x, y, w, h: Math.max(0.3, 6.75 - y), fontFace: HURUF, fontSize: 10, color: W.catatan, valign: 'top', fit: 'shrink', margin: 0 });
}

export function bangunPptx(Kelas: KelasPptx, k: KartuBanding): Dek {
  const dek = new Kelas();
  dek.layout = 'LAYOUT_WIDE';
  dek.title = `Product Comparison - ${k.judul}`;
  dek.subject = k.produk.map(p => p.nama).join(' vs ');
  dek.author = 'AV Solution Tools';
  const kaki = /product comparison/i.test(k.kategori) ? k.kategori : `Product Comparison · ${k.kategori}`;
  dek.defineSlideMaster({
    title: MASTER, background: { color: W.putih },
    objects: [{ text: { text: kaki, options: { x: ML, y: 7.02, w: 9, h: 0.3, fontFace: HURUF, fontSize: 9, color: W.catatan, margin: 0 } } }],
    slideNumber: { x: LEBAR - ML - 0.8, y: 7.02, w: 0.8, h: 0.3, fontFace: HURUF, fontSize: 9, color: W.catatan, align: 'right' },
  });
  slideJudul(dek, k);
  slideSpek(dek, k);
  slideRingkasan(dek, k);
  return dek;
}
