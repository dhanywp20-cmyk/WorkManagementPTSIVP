export const PIPA_EMT = [
  { v: '1/2', l: 'EMT 1/2" · Ø dalam 15,8 mm', d: 15.8 },
  { v: '3/4', l: 'EMT 3/4" · Ø dalam 20,9 mm', d: 20.9 },
  { v: '1', l: 'EMT 1" · Ø dalam 26,6 mm', d: 26.6 },
  { v: '1-1/4', l: 'EMT 1-1/4" · Ø dalam 35,1 mm', d: 35.1 },
  { v: '1-1/2', l: 'EMT 1-1/2" · Ø dalam 40,9 mm', d: 40.9 },
  { v: '2', l: 'EMT 2" · Ø dalam 52,5 mm', d: 52.5 },
  { v: '2-1/2', l: 'EMT 2-1/2" · Ø dalam 69,4 mm', d: 69.4 },
  { v: '3', l: 'EMT 3" · Ø dalam 85,2 mm', d: 85.2 },
  { v: '4', l: 'EMT 4" · Ø dalam 110,1 mm', d: 110.1 },
] as const;

export interface KabelKonduit { id: string; nama: string; od: number; qty: number }

export interface IsianKonduit {
  jenis: 'pipa' | 'tray';
  pipa: string;
  dalamManual: number;
  lebarTray: number;
  tinggiTray: number;
  batasTray: number;
  kabel: KabelKonduit[];
}

export const batasIsiPipa = (jumlahKabel: number) => (jumlahKabel <= 1 ? 0.53 : jumlahKabel === 2 ? 0.31 : 0.4);
export const luasLingkaran = (d: number) => (Number.isFinite(d) && d > 0 ? (Math.PI * d * d) / 4 : 0);

export function hitungKonduit(i: IsianKonduit) {
  const kabel = i.kabel.filter(k => k.od > 0 && k.qty > 0);
  const jumlah = kabel.reduce((s, k) => s + Math.floor(k.qty), 0);
  const luasKabel = kabel.reduce((s, k) => s + luasLingkaran(k.od) * Math.floor(k.qty), 0);
  const odMaks = kabel.reduce((m, k) => Math.max(m, k.od), 0);
  const radiusTekuk = odMaks * 4;
  if (i.jenis === 'tray') {
    const luasJalur = Math.max(0, i.lebarTray) * Math.max(0, i.tinggiTray);
    const batas = Math.min(1, Math.max(0, i.batasTray / 100));
    const isi = luasJalur ? luasKabel / luasJalur : 0;
    return { jumlah, luasKabel, luasJalur, batas, isi, aman: luasJalur > 0 && isi <= batas, odMaks, radiusTekuk, saranPipa: null as null | (typeof PIPA_EMT)[number], dalam: 0 };
  }
  const pilihan = PIPA_EMT.find(p => p.v === i.pipa);
  const dalam = i.pipa === 'manual' ? Math.max(0, i.dalamManual) : pilihan?.d ?? 0;
  const luasJalur = luasLingkaran(dalam);
  const batas = batasIsiPipa(jumlah);
  const isi = luasJalur ? luasKabel / luasJalur : 0;
  const muat = (d: number) => luasKabel > 0 && luasKabel <= luasLingkaran(d) * batas && d > odMaks;
  const saranPipa = PIPA_EMT.find(p => muat(p.d)) ?? null;
  return { jumlah, luasKabel, luasJalur, batas, isi, aman: luasJalur > 0 && isi <= batas && dalam > odMaks, odMaks, radiusTekuk, saranPipa, dalam };
}
