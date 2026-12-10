export interface IsianMikrofon {
  panjang: number;
  lebar: number;
  tinggiPlafon: number;
  tinggiMulut: number;
  cara: 'sudut' | 'kotak';
  sudut: number;
  sisiKotak: number;
  peserta: number;
  micTerbuka: number;
}

const rad = (d: number) => (d * Math.PI) / 180;

export const radiusCakupan = (tinggiMic: number, tinggiMulut: number, sudut: number) =>
  tinggiMic > tinggiMulut && sudut > 0 && sudut < 180 ? (tinggiMic - tinggiMulut) * Math.tan(rad(sudut) / 2) : 0;

export const penguranganNom = (n: number) => (n >= 1 ? 10 * Math.log10(n) : 0);

export function hitungMikrofon(i: IsianMikrofon) {
  const radius = i.cara === 'sudut' ? radiusCakupan(i.tinggiPlafon, i.tinggiMulut, i.sudut) : 0;
  const sisi = i.cara === 'sudut' ? radius * Math.SQRT2 : Math.max(0, i.sisiKotak);
  const kolom = sisi > 0 && i.panjang > 0 ? Math.ceil(i.panjang / sisi - 1e-9) : 0;
  const baris = sisi > 0 && i.lebar > 0 ? Math.ceil(i.lebar / sisi - 1e-9) : 0;
  const jumlah = kolom * baris;
  const luasRuang = Math.max(0, i.panjang) * Math.max(0, i.lebar);
  const luasPerMic = sisi * sisi;
  const jarakX = kolom ? i.panjang / kolom : 0;
  const jarakY = baris ? i.lebar / baris : 0;
  const nom = Math.max(1, Math.round(i.micTerbuka));
  return {
    radius, sisi, kolom, baris, jumlah, luasRuang, luasPerMic, jarakX, jarakY,
    pesertaPerMic: jumlah ? i.peserta / jumlah : 0,
    nom, turunGain: penguranganNom(nom),
    titik: Array.from({ length: jumlah }, (_, n) => ({ x: jarakX * ((n % kolom) + 0.5), y: jarakY * (Math.floor(n / kolom) + 0.5) })),
  };
}
