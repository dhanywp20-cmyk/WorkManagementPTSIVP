export const HURUF_GAMBAR = 'Segoe UI, Inter, Arial, sans-serif';

export const muatGambar = (src: string, pesan = 'Gambar tidak bisa dimuat.') => new Promise<HTMLImageElement>((ok, gagal) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => gagal(new Error(pesan));
  img.src = src;
});
