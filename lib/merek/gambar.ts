export const LOGO_RINGAN: Record<string, string> = { '/logo-mark.png': '/logo-mark-192.webp' };
export const GEDUNG_KECIL: Record<string, string> = { '/login/gedung.webp': '/login/gedung-720.webp' };
const LEBAR_GEDUNG = 1364;
const LEBAR_KECIL = 720;

export const logoRingan = (url: string) => LOGO_RINGAN[url] ?? url;

export function ukuranGedung(url: string): { srcSet?: string; sizes?: string } {
  const kecil = GEDUNG_KECIL[url];
  return kecil ? { srcSet: `${kecil} ${LEBAR_KECIL}w, ${url} ${LEBAR_GEDUNG}w`, sizes: '(max-width: 767px) 75vw, 112vh' } : {};
}
