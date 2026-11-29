export type Kebutuhan = 'usb' | 'kontrol' | 'poh' | 'lan' | 'multi' | 'latensi';

export const KEBUTUHAN_TRANSPORT: { v: Kebutuhan; l: string; singkat: string; ket: string }[] = [
  { v: 'kontrol', l: 'Kontrol IR / RS-232', singkat: 'kontrol IR / RS-232', ket: 'Menyalakan & mengatur display dari ruang kontrol' },
  { v: 'usb', l: 'USB / KVM', singkat: 'USB / KVM', ket: 'Kamera, touch screen, keyboard-mouse ikut lewat satu kabel' },
  { v: 'poh', l: 'Penerima tanpa adaptor', singkat: 'daya lewat kabel', ket: 'Daya lewat kabel (PoH / PoE) di sisi display' },
  { v: 'lan', l: 'Ethernet di sisi display', singkat: 'Ethernet', ket: 'Port LAN ikut dibawa ke lokasi display' },
  { v: 'multi', l: 'Satu sumber ke banyak layar', singkat: 'multi-layar', ket: 'Matrix / multicast, bisa ditambah tanpa tarik kabel baru' },
  { v: 'latensi', l: 'Latensi sangat rendah', singkat: 'latensi rendah', ket: 'Interaktif, kamera live, IFP, gaming (< 1 frame)' },
];

export interface Transport {
  v: string; l: string; kapasitasGbps: number; kompresi?: boolean; fitur: Kebutuhan[]; kabel: string; ket: string;
  maksM: (gbps: number) => number; labelJarak?: string;
}

export const GBPS_4K60_444_10BIT = 17.82;

export const TRANSPORT: Transport[] = [
  { v: 'hdmi', l: 'Kabel HDMI pasif', kapasitasGbps: 42.6, fitur: ['latensi'], kabel: 'HDMI bersertifikat (Premium / Ultra High Speed)',
    ket: 'Paling murah, tanpa perangkat; panjang aman turun saat bandwidth naik.', maksM: g => (g <= 8.16 ? 10 : g <= 14.4 ? 5 : 3) },
  { v: 'aoc', l: 'HDMI AOC (kabel fiber aktif)', kapasitasGbps: 42.6, fitur: ['latensi'], kabel: 'HDMI AOC',
    ket: 'Searah sumber → display, tidak bisa dipotong / disambung; jaga radius tekuk saat ditarik.', maksM: g => (g <= 14.4 ? 100 : 50) },
  { v: 'hdbt', l: 'Extender HDBaseT 2.0', kapasitasGbps: 8.16, fitur: ['kontrol', 'poh', 'lan', 'latensi', 'usb'], kabel: 'Cat6A / Cat6 solid (STP)',
    ket: '4K60 hanya 4:2:0 8-bit; USB / KVM hanya pada model ber-USB. Model berkompresi (DSC / ICT) bisa 4K60 4:4:4.', maksM: g => (g <= 4 ? 100 : 70) },
  { v: 'hdbt3', l: 'Extender HDBaseT 3.0', kapasitasGbps: 16, fitur: ['kontrol', 'poh', 'lan', 'latensi', 'usb'], kabel: 'Cat6A solid (STP)',
    ket: '4K60 4:4:4 8-bit tanpa kompresi, USB 2.0 & LAN 1 GbE dalam satu kabel.', maksM: () => 100 },
  { v: 'fiber', l: 'Extender HDMI over fiber', kapasitasGbps: 14.4, fitur: ['kontrol', 'latensi', 'usb'], kabel: 'Fiber single-mode (multimode ±300 m)',
    ket: 'Jarak jauh / antar gedung, kebal EMI & induksi petir; USB pada model KVM.', maksM: () => 10000 },
  { v: 'avoip', l: 'AV-over-IP 1 GbE (H.264 / H.265 / JPEG2000)', kapasitasGbps: GBPS_4K60_444_10BIT, kompresi: true, fitur: ['kontrol', 'usb', 'poh', 'lan', 'multi'],
    kabel: 'Cat6 + switch managed 1 GbE (IGMP snooping)', ket: 'Terkompresi, latensi 1-3 frame (H.264 lebih); paling hemat untuk matrix besar & distribusi.',
    maksM: () => Infinity, labelJarak: '100 m per segmen' },
  { v: 'sdvoe', l: 'AV-over-IP 10 GbE (SDVoE)', kapasitasGbps: GBPS_4K60_444_10BIT, kompresi: true, fitur: ['kontrol', 'usb', 'lan', 'multi', 'latensi'],
    kabel: 'Cat6A / fiber SFP+ + switch 10 GbE', ket: 'Hampir tanpa kompresi, latensi < 0,1 ms; switch 10 GbE lebih mahal.',
    maksM: () => Infinity, labelJarak: '100 m Cat6A / km via fiber' },
];

const angka = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

export function labelJarakMaks(t: Transport, gbps: number): string {
  if (t.labelJarak) return t.labelJarak;
  const m = t.maksM(gbps);
  return m >= 1000 ? `${angka(m / 1000)} km` : `${angka(m)} m`;
}

export function pilihTransport(gbps: number, jarakM: number, butuh: readonly Kebutuhan[]) {
  const hasil = TRANSPORT.map(t => {
    const maks = t.maksM(gbps), alasan: string[] = [];
    if (gbps > t.kapasitasGbps) alasan.push(t.kompresi ? 'di atas 4K60 4:4:4' : `butuh ${angka(gbps)} > ${angka(t.kapasitasGbps)} Gbps`);
    if (jarakM > maks) alasan.push(`maks ${labelJarakMaks(t, gbps)}`);
    const kurang = butuh.filter(k => !t.fitur.includes(k));
    if (kurang.length) alasan.push(`tanpa ${kurang.map(k => KEBUTUHAN_TRANSPORT.find(x => x.v === k)?.singkat ?? k).join(', ')}`);
    return { ...t, maks, ok: alasan.length === 0, alasan };
  });
  return { hasil, saran: hasil.find(h => h.ok) ?? null };
}
