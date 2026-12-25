'use client';
import { type KartuBanding, namaBerkasPdf } from '@/lib/perbandingan/inti';
import { unduhUrl } from '@/lib/dokumen/lembar-cetak';
import { buatPdf } from './unduh-pdf';
import { pdfjs } from './baca-pdf';

export type FormatUnduh = 'pdf' | 'png' | 'pptx';
export const FORMAT_UNDUH: { f: FormatUnduh; label: string; ket: string }[] = [
  { f: 'pdf', label: 'PDF', ket: 'A4 siap kirim ke customer' },
  { f: 'png', label: 'Gambar PNG', ket: 'Untuk WhatsApp / chat' },
  { f: 'pptx', label: 'PowerPoint', ket: 'Slide 16:9 bisa diedit' },
];
const SKALA_PNG = 2, SISA_BAWAH = 36 * SKALA_PNG;

function tinggiIsi(c: HTMLCanvasElement): number {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y > 0; y--) {
    for (let x = 0, i = y * c.width * 4; x < c.width; x++, i += 4) if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) return Math.min(c.height, y + 1 + SISA_BAWAH);
  }
  return c.height;
}

function simpan(blob: Blob, nama: string) {
  const url = URL.createObjectURL(blob);
  unduhUrl(url, nama);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function buatPng(k: KartuBanding): Promise<Blob> {
  const lib = await pdfjs();
  const tugas = lib.getDocument({ data: new Uint8Array(await (await buatPdf(k)).arrayBuffer()) });
  try {
    const dok = await tugas.promise;
    const kanvas: HTMLCanvasElement[] = [];
    for (let i = 1; i <= dok.numPages; i++) {
      const hal = await dok.getPage(i), vp = hal.getViewport({ scale: SKALA_PNG });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await hal.render({ canvas: c, viewport: vp }).promise;
      kanvas.push(c);
    }
    const jarak = 16 * SKALA_PNG, lebar = Math.max(...kanvas.map(c => c.width)), tinggi = kanvas.map(tinggiIsi);
    const akhir = document.createElement('canvas');
    akhir.width = lebar; akhir.height = tinggi.reduce((s, h) => s + h, 0) + jarak * (kanvas.length - 1);
    const g = akhir.getContext('2d')!;
    g.fillStyle = '#e2e8f0'; g.fillRect(0, 0, akhir.width, akhir.height);
    let y = 0;
    kanvas.forEach((c, i) => { g.drawImage(c, 0, 0, c.width, tinggi[i], 0, y, c.width, tinggi[i]); y += tinggi[i] + jarak; });
    return await new Promise<Blob>((ok, gagal) => akhir.toBlob(b => (b ? ok(b) : gagal(new Error('Gambar PNG gagal dibuat.'))), 'image/png'));
  } finally { void tugas.destroy(); }
}

async function buatPptx(k: KartuBanding): Promise<Blob> {
  const [{ default: Pptx }, { bangunPptx }] = await Promise.all([import('pptxgenjs'), import('@/lib/perbandingan/pptx')]);
  return (await bangunPptx(Pptx, k).write({ outputType: 'blob' })) as Blob;
}

export async function unduhBanding(k: KartuBanding, f: FormatUnduh): Promise<void> {
  const blob = f === 'png' ? await buatPng(k) : f === 'pptx' ? await buatPptx(k) : await buatPdf(k);
  simpan(blob, namaBerkasPdf(k.produk, f));
}
