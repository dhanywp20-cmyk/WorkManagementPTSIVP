export interface SatuanKonversi { k: string; l: string; ke: (x: number) => number; dari: (dasar: number) => number }
export interface GrupKonversi { k: string; judul: string; ikon: string; ket: string; satuan: SatuanKonversi[]; awal: { n: number; u: string } }

const lin = (k: string, l: string, faktor: number): SatuanKonversi => ({ k, l, ke: x => x * faktor, dari: b => b / faktor });
const log10 = (x: number) => (x > 0 ? Math.log10(x) : NaN);
const V_DBU = Math.sqrt(0.6);
const P_REF = 20e-6;
const C_UDARA = 343;
const D_AWG36 = 0.127, BASIS_AWG = 92;

export const diameterAwg = (n: number) => D_AWG36 * Math.pow(BASIS_AWG, (36 - n) / 39);
export const luasAwg = (n: number) => (Math.PI / 4) * diameterAwg(n) ** 2;
export const awgDariLuas = (mm2: number) => (mm2 > 0 ? 36 - 39 * Math.log(Math.sqrt((4 * mm2) / Math.PI) / D_AWG36) / Math.log(BASIS_AWG) : NaN);
export const teksAwg = (n: number) => (!Number.isFinite(n) ? '-' : Math.round(n) <= 0 ? `${1 - Math.round(n)}/0` : String(Math.round(n)));

export const GRUP_KONVERSI: GrupKonversi[] = [
  { k: 'panjang', judul: 'Panjang', ikon: '📏', ket: '1 inci = 25,4 mm, 1 kaki = 0,3048 m (definisi internasional).', awal: { n: 10, u: 'ft' }, satuan: [
    lin('mm', 'Milimeter (mm)', 0.001), lin('cm', 'Sentimeter (cm)', 0.01), lin('m', 'Meter (m)', 1),
    lin('in', 'Inci (in)', 0.0254), lin('ft', 'Kaki (ft)', 0.3048), lin('yd', 'Yard (yd)', 0.9144)] },
  { k: 'luas', judul: 'Luas', ikon: '⬛', ket: '1 ft² = 0,09290304 m².', awal: { n: 100, u: 'ft2' }, satuan: [
    lin('m2', 'Meter persegi (m²)', 1), lin('ft2', 'Kaki persegi (ft²)', 0.09290304), lin('in2', 'Inci persegi (in²)', 0.00064516)] },
  { k: 'berat', judul: 'Berat', ikon: '⚖', ket: '1 lb = 0,45359237 kg.', awal: { n: 50, u: 'lb' }, satuan: [
    lin('g', 'Gram (g)', 0.001), lin('kg', 'Kilogram (kg)', 1), lin('lb', 'Pon (lb)', 0.45359237), lin('t', 'Ton metrik (t)', 1000)] },
  { k: 'suhu', judul: 'Suhu', ikon: '🌡', ket: '°F = °C × 9/5 + 32; K = °C + 273,15. Datasheet AS sering memakai °F untuk suhu operasi.', awal: { n: 104, u: 'F' }, satuan: [
    { k: 'C', l: 'Celsius (°C)', ke: x => x, dari: b => b },
    { k: 'F', l: 'Fahrenheit (°F)', ke: x => ((x - 32) * 5) / 9, dari: b => (b * 9) / 5 + 32 },
    { k: 'K', l: 'Kelvin (K)', ke: x => x - 273.15, dari: b => b + 273.15 }] },
  { k: 'iluminansi', judul: 'Cahaya di permukaan (iluminansi)', ikon: '💡', ket: '1 foot-candle = 1 lm/ft² = 10,764 lux. Dipakai untuk cahaya ruang yang jatuh ke layar.', awal: { n: 50, u: 'fc' }, satuan: [
    lin('lux', 'Lux (lx)', 1), lin('fc', 'Foot-candle (fc)', 1 / 0.09290304)] },
  { k: 'luminansi', judul: 'Kecerahan layar (luminansi)', ikon: '🔆', ket: '1 foot-lambert = 3,426 cd/m² (nits). Brosur proyektor/layar AS memakai fL, display & LED memakai nits.', awal: { n: 16, u: 'fL' }, satuan: [
    lin('nit', 'Nits (cd/m²)', 1), lin('fL', 'Foot-lambert (fL)', 3.4262591)] },
  { k: 'daya', judul: 'Daya & panas', ikon: '🔥', ket: '1 W = 3,412 BTU/h. PK AC memakai kebiasaan pasar ±9.000 BTU/h per PK. 1 hp mekanis = 745,7 W.', awal: { n: 1500, u: 'W' }, satuan: [
    lin('W', 'Watt (W)', 1), lin('kW', 'Kilowatt (kW)', 1000), lin('BTU', 'BTU/jam', 1 / 3.412142),
    lin('PK', 'PK AC (≈9.000 BTU/h)', 9000 / 3.412142), lin('hp', 'Horsepower (hp)', 745.7), lin('kkal', 'kkal/jam', 1.163)] },
  { k: 'data', judul: 'Laju data & rekaman', ikon: '📶', ket: '1 MB/s = 8 Mbps. GB/jam & GB/hari = ukuran rekaman bila aliran direkam terus (CCTV, streaming). Desimal (1 GB = 10⁹ byte).', awal: { n: 8, u: 'Mbps' }, satuan: [
    lin('kbps', 'kbps', 1e3), lin('Mbps', 'Mbps', 1e6), lin('Gbps', 'Gbps', 1e9), lin('MBs', 'MB/s', 8e6),
    lin('GBjam', 'GB per jam', 8e9 / 3600), lin('GBhari', 'GB per hari', 8e9 / 86400)] },
  { k: 'level', judul: 'Level sinyal audio', ikon: '🎚', ket: '0 dBu = 0,775 Vrms (= dBm pada 600 Ω), 0 dBV = 1 Vrms. Line pro +4 dBu, consumer −10 dBV. Watt @ Ω = daya sinus ke beban itu (V²/R).', awal: { n: 4, u: 'dBu' }, satuan: [
    lin('V', 'Volt RMS (Vrms)', 1), lin('mV', 'Milivolt RMS (mV)', 0.001), lin('Vpp', 'Volt puncak-puncak (sinus)', 1 / (2 * Math.SQRT2)),
    { k: 'dBu', l: 'dBu', ke: x => V_DBU * 10 ** (x / 20), dari: b => 20 * log10(b / V_DBU) },
    { k: 'dBV', l: 'dBV', ke: x => 10 ** (x / 20), dari: b => 20 * log10(b) },
    { k: 'W8', l: 'Watt @ 8 Ω', ke: x => Math.sqrt(Math.max(0, x) * 8), dari: b => (b * b) / 8 },
    { k: 'W4', l: 'Watt @ 4 Ω', ke: x => Math.sqrt(Math.max(0, x) * 4), dari: b => (b * b) / 4 }] },
  { k: 'desibel', judul: 'Rasio ⇄ desibel', ikon: '➗', ket: 'dB tegangan = 20·log(rasio), dB daya = 10·log(rasio). +6 dB ≈ 2× tegangan, +3 dB ≈ 2× daya, +10 dB ≈ 2× keras terdengar.', awal: { n: 6, u: 'dB' }, satuan: [
    { k: 'dB', l: 'Desibel (dB)', ke: x => x, dari: b => b },
    { k: 'rv', l: 'Rasio tegangan / SPL (×)', ke: x => 20 * log10(x), dari: b => 10 ** (b / 20) },
    { k: 'rp', l: 'Rasio daya (×)', ke: x => 10 * log10(x), dari: b => 10 ** (b / 10) }] },
  { k: 'spl', judul: 'Tekanan suara', ikon: '🔊', ket: 'dB SPL = 20·log(p / 20 µPa). 94 dB SPL = 1 Pa (titik kalibrasi mikrofon).', awal: { n: 94, u: 'dB' }, satuan: [
    { k: 'dB', l: 'dB SPL', ke: x => P_REF * 10 ** (x / 20), dari: b => 20 * log10(b / P_REF) },
    lin('Pa', 'Pascal (Pa)', 1), lin('mPa', 'Milipascal (mPa)', 0.001)] },
  { k: 'frekuensi', judul: 'Frekuensi ⇄ panjang gelombang', ikon: '🌊', ket: 'Panjang gelombang suara di udara 20 °C (343 m/s): λ = 343 / f. Berguna untuk jarak subwoofer, bass trap & mode ruang.', awal: { n: 100, u: 'Hz' }, satuan: [
    lin('Hz', 'Hertz (Hz)', 1), lin('kHz', 'Kilohertz (kHz)', 1000),
    { k: 'lm', l: 'Panjang gelombang (m)', ke: x => (x > 0 ? C_UDARA / x : NaN), dari: b => (b > 0 ? C_UDARA / b : NaN) },
    { k: 'lcm', l: 'Panjang gelombang (cm)', ke: x => (x > 0 ? (C_UDARA * 100) / x : NaN), dari: b => (b > 0 ? (C_UDARA * 100) / b : NaN) }] },
  { k: 'kabel', judul: 'Ukuran kabel (AWG ⇄ mm²)', ikon: '🧵', ket: 'Rumus AWG standar ASTM B258: d = 0,127 mm × 92^((36−n)/39). Penampang tembaga; kabel serabut sedikit lebih besar diameternya.', awal: { n: 14, u: 'awg' }, satuan: [
    { k: 'awg', l: 'AWG', ke: x => luasAwg(x), dari: b => awgDariLuas(b) },
    lin('mm2', 'Penampang (mm²)', 1),
    { k: 'dmm', l: 'Diameter konduktor pejal (mm)', ke: x => (Math.PI / 4) * x * x, dari: b => Math.sqrt((4 * b) / Math.PI) }] },
];

export const grupKonversi = (k: string) => GRUP_KONVERSI.find(g => g.k === k);

export function konversi(g: GrupKonversi, n: number, dari: string): { k: string; l: string; nilai: number }[] {
  const asal = g.satuan.find(s => s.k === dari) ?? g.satuan[0];
  const dasar = Number.isFinite(n) ? asal.ke(n) : NaN;
  return g.satuan.map(s => ({ k: s.k, l: s.l, nilai: Number.isFinite(dasar) ? s.dari(dasar) : NaN }));
}

export function fKonversi(n: number): string {
  if (!Number.isFinite(n)) return '-';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e9 || a < 1e-4) return n.toExponential(3).replace('.', ',');
  return n.toLocaleString('id-ID', a >= 1000 ? { maximumFractionDigits: 1 } : { maximumSignificantDigits: 5 });
}
