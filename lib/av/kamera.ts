export const DORI = [
  { k: 'deteksi', l: 'Deteksi', ppm: 25, ket: 'tahu ada orang / kendaraan' },
  { k: 'observasi', l: 'Observasi', ppm: 62.5, ket: 'ciri umum terlihat, mis. pakaian' },
  { k: 'rekognisi', l: 'Rekognisi', ppm: 125, ket: 'mengenali orang yang pernah dilihat' },
  { k: 'identifikasi', l: 'Identifikasi', ppm: 250, ket: 'memastikan identitas tanpa ragu' },
] as const;
export type LevelDori = (typeof DORI)[number];

export const RESOLUSI_KAMERA = [
  { v: '1280x720', l: 'HD 720p · 1280 × 720', x: 1280, y: 720 },
  { v: '1920x1080', l: 'Full HD 1080p · 1920 × 1080', x: 1920, y: 1080 },
  { v: '2560x1440', l: '4 MP · 2560 × 1440', x: 2560, y: 1440 },
  { v: '3840x2160', l: '4K / 8 MP · 3840 × 2160', x: 3840, y: 2160 },
] as const;

const rad = (d: number) => (d * Math.PI) / 180;
const sudutSah = (d: number) => Number.isFinite(d) && d > 0.5 && d < 179.5;

export const lebarTangkap = (hfov: number, jarak: number) => (sudutSah(hfov) && jarak > 0 ? 2 * jarak * Math.tan(rad(hfov) / 2) : 0);
export const jarakUntukLebar = (hfov: number, lebar: number) => (sudutSah(hfov) && lebar > 0 ? lebar / (2 * Math.tan(rad(hfov) / 2)) : 0);
export const jarakMaksDori = (hfov: number, resX: number, ppm: number) => (sudutSah(hfov) && resX > 0 && ppm > 0 ? resX / ppm / (2 * Math.tan(rad(hfov) / 2)) : 0);
export const vfovDari = (hfov: number, resX: number, resY: number) =>
  sudutSah(hfov) && resX > 0 && resY > 0 ? (2 * Math.atan(Math.tan(rad(hfov) / 2) * (resY / resX)) * 180) / Math.PI : 0;
export const levelDari = (ppm: number): LevelDori | null => [...DORI].reverse().find(d => ppm >= d.ppm) ?? null;

export interface IsianKamera { resolusi: string; hfov: number; hfovTele: number; jarak: number; lebarPerlu: number }

export function hitungKamera(i: IsianKamera) {
  const r = RESOLUSI_KAMERA.find(x => x.v === i.resolusi) ?? RESOLUSI_KAMERA[1];
  const tele = sudutSah(i.hfovTele) && i.hfovTele < i.hfov ? i.hfovTele : 0;
  const lensa = (hfov: number) => {
    const lebar = lebarTangkap(hfov, i.jarak), ppm = lebar ? r.x / lebar : 0;
    return { hfov, vfov: vfovDari(hfov, r.x, r.y), lebar, tinggi: lebar * (r.y / r.x), ppm, level: levelDari(ppm), jarakMaks: DORI.map(d => jarakMaksDori(hfov, r.x, d.ppm)) };
  };
  const lebar = lensa(i.hfov);
  return {
    r, lebar, tele: tele ? lensa(tele) : null, zoomOptik: tele ? Math.tan(rad(i.hfov) / 2) / Math.tan(rad(tele) / 2) : 1,
    jarakMinPas: jarakUntukLebar(i.hfov, i.lebarPerlu), muat: i.lebarPerlu <= 0 || lebar.lebar >= i.lebarPerlu,
  };
}
