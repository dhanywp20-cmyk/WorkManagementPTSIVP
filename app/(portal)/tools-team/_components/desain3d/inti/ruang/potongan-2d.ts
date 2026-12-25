import { kotakDari, potongKotak, selubung } from './geometri-2d';
import { sinarProyektor, type Sinar } from '../proyektor/inti';
import { daftarRuang, ruangDari } from './inti';
import { cahayaProyektor, type CahayaProyektor, type SisiRuang } from './sinar-2d';
import { ARAH_TAMPAK, type ArahTampak, ke2D, type Label2D, type Sinar2D, type T2, type Tampak2D, tampak2D, type Ukur2D } from './tampak-2d';
import type { Benda, Ruang, Titik } from '../tipe';

export interface Pandang2D { kunci: string; arah: ArahTampak; label: string; judul: string; ri?: number; sisi?: SisiRuang }
export interface Tembakan { p: Benda; ri: number; s: Sinar; c: CahayaProyektor }

const NAMA_SISI: Record<SisiRuang, string> = {
  depan: 'Dinding depan', belakang: 'Dinding belakang', kiri: 'Dinding kiri', kanan: 'Dinding kanan', lantai: 'Lantai', plafon: 'Plafon',
};
const ARAH_POTONG: Partial<Record<SisiRuang, ArahTampak>> = { kiri: 'depan', kanan: 'depan', depan: 'kanan', belakang: 'kanan' };
const URUT_SISI: SisiRuang[] = ['kiri', 'kanan', 'depan', 'belakang', 'lantai', 'plafon'];
const TEGAK: Record<'u' | 'z', SisiRuang[]> = { u: ['kiri', 'kanan', 'lantai', 'plafon'], z: ['depan', 'belakang', 'lantai', 'plafon'] };
const angka = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 2 });
const semuaTampil = () => true;

export const PANDANG_ATAS: Pandang2D = { kunci: 'atas', arah: 'atas', label: 'Denah', judul: 'Denah (tampak atas)' };

export function tembakanProyektor(ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = semuaTampil): Tembakan[] {
  const kr = daftarRuang(ruang);
  return semua.filter(b => b.jenis === 'proyektor' && tampil(b)).map(p => {
    const ri = Math.min(kr.length - 1, Math.max(0, ruangDari(ruang, p.x))), s = sinarProyektor(p, semua, ruang);
    return { p, ri, s, c: cahayaProyektor(p, s, kr[ri]) };
  });
}

function arahPotong(x: Tembakan): ArahTampak {
  const tetap = ARAH_POTONG[x.c.sasaran];
  if (tetap) return tetap;
  const d: Titik = [x.c.pusat[0] - x.c.L.O[0], 0, x.c.pusat[2] - x.c.L.O[2]];
  return Math.abs(d[0]) >= Math.abs(d[2]) ? 'depan' : 'kanan';
}

export function daftarPandang2D(ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = semuaTampil): Pandang2D[] {
  const kr = daftarRuang(ruang), tb = tembakanProyektor(ruang, semua, tampil);
  if (!tb.length) return [PANDANG_ATAS, ...ARAH_TAMPAK.slice(1).map(x => ({ kunci: x.v, arah: x.v, label: x.l, judul: `Tampak ${x.l.toLowerCase()}` }))];
  const hasil = new Map<string, Pandang2D>();
  for (const x of [...tb].sort((a, b) => a.ri - b.ri || URUT_SISI.indexOf(a.c.sasaran) - URUT_SISI.indexOf(b.c.sasaran))) {
    const sisi = x.c.sasaran, kunci = `potong-${x.ri}-${sisi}`;
    if (hasil.has(kunci)) continue;
    const k = kr[x.ri], dinding = sisi !== 'lantai' && sisi !== 'plafon', awal = kr.length > 1 ? `R${x.ri + 1} · ` : '';
    const panjang = dinding ? ` ${angka(sisi === 'kiri' || sisi === 'kanan' ? k.l : k.p)} m` : '';
    hasil.set(kunci, {
      kunci, arah: arahPotong(x), ri: x.ri, sisi, label: `${awal}${NAMA_SISI[sisi]}${panjang}`,
      judul: `${awal}Tampak samping · tembakan ke ${NAMA_SISI[sisi].toLowerCase()}${dinding ? ` (panjang${panjang})` : ''}`,
    });
  }
  return [PANDANG_ATAS, ...hasil.values()];
}

export const proyektorPandang = (pd: Pandang2D, ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = semuaTampil): Benda[] =>
  pd.sisi ? tembakanProyektor(ruang, semua, tampil).filter(x => x.ri === pd.ri && x.c.sasaran === pd.sisi).map(x => x.p)
    : semua.filter(b => b.jenis === 'proyektor' && tampil(b));

function ruas(pg: T2[]): [T2, T2] {
  const k = kotakDari(pg);
  return k.u1 - k.u0 < k.v1 - k.v0 ? [[(k.u0 + k.u1) / 2, k.v0], [(k.u0 + k.u1) / 2, k.v1]] : [[k.u0, (k.v0 + k.v1) / 2], [k.u1, (k.v0 + k.v1) / 2]];
}

export function potongan2D(pd: Pandang2D, ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = semuaTampil, acuanId?: string | null): Tampak2D {
  const arah = pd.arah, P = (t: Titik) => ke2D(arah, t), ri = pd.ri ?? 0;
  const tb = tembakanProyektor(ruang, semua, tampil).filter(x => x.ri === ri && x.c.sasaran === pd.sisi);
  const ids = new Set(tb.flatMap(x => [x.p.id, ...(x.s.layar ? [x.s.layar.id] : [])]));
  const dasar = tampak2D(arah, ruang, semua, b => ids.has(b.id) && tampil(b));
  const k = dasar.ruang[ri] ?? dasar.ruang[0];
  const tegak = TEGAK[arah === 'depan' || arah === 'belakang' ? 'u' : 'z'];
  const geo = tb.map(x => {
    const lensa = P(x.s.asal), kena = x.c.permukaan.filter(q => q.sisi === pd.sisi || (!x.s.layar && tegak.includes(q.sisi)));
    const sasaran = kena.filter(q => q.sisi === pd.sisi).flatMap(q => q.poligon.map(P));
    const lantai = kena.filter(q => q.sisi === 'lantai' && pd.sisi !== 'lantai').flatMap(q => q.poligon.map(P));
    const poligon = potongKotak(selubung([lensa, ...kena.flatMap(q => q.poligon.map(P))]), k);
    return { x, lensa, sasaran, lantai, poligon, terang: kena.map(q => ruas(q.poligon.map(P))) };
  }).filter(g => g.sasaran.length);
  const bulat = (v: number) => Math.round(v / 10);
  const kunciGeo = (g: (typeof geo)[number]) => [...g.lensa, ...g.poligon.flat()].map(bulat).join();
  const kelompok = new Map<string, typeof geo>();
  for (const g of geo) kelompok.set(kunciGeo(g), [...(kelompok.get(kunciGeo(g)) ?? []), g]);
  const terbanyak = [...kelompok.values()].sort((a, b) => b.length - a.length)[0]?.[0];
  const acuan = geo.find(g => g.x.p.id === acuanId) ?? terbanyak;
  const sinar: Sinar2D[] = [...kelompok.values()].map(([g]) => ({ id: g.x.p.id, poligon: g.poligon, gambar: [], terang: g.terang }));

  const J = Math.max(250, Math.max(k.u1 - k.u0, k.v1 - k.v0) * 0.05), ukur: Ukur2D[] = [], bantu: [T2, T2][] = [];
  const ada = (a: number, b: number) => Math.abs(b - a) >= 20, sbA = acuan ? kotakDari(acuan.sasaran) : null;
  const dinding = pd.sisi !== 'lantai' && pd.sisi !== 'plafon', uT = sbA ? (sbA.u0 + sbA.u1) / 2 : k.u0;
  const kiri = !dinding || Math.abs(uT - k.u0) <= Math.abs(uT - k.u1), uSeberang = kiri ? k.u1 : k.u0, arahLuar = kiri ? -1 : 1;
  ukur.push({ a: [k.u0, k.v0], b: [k.u1, k.v0], nilai: k.u1 - k.u0, geser: -J * 1.6, tebal: true, jenis: 'ruang' });
  ukur.push({ a: [uSeberang, k.v0], b: [uSeberang, k.v1], nilai: k.v1 - k.v0, geser: arahLuar * J * 1.6, tebal: true, jenis: 'ruang' });
  if (acuan && sbA) {
    const [lu, lv] = acuan.lensa, sb = sbA;
    const rantai = (titik: number[], buat: (a: number, b: number) => Ukur2D) => {
      const t = [...new Set(titik.map(Math.round))].sort((a, b) => a - b);
      for (let i = 0; i + 1 < t.length; i++) if (ada(t[i], t[i + 1])) ukur.push(buat(t[i], t[i + 1]));
    };
    bantu.push([[lu, lv], [uSeberang, lv]]);
    rantai(dinding ? [k.v0, lv, k.v1] : [k.v0, lv], (a, b) => ({ a: [uSeberang, a], b: [uSeberang, b], nilai: b - a, geser: arahLuar * J * 0.8, jenis: 'ruang' }));
    if (dinding) {
      ukur.push({ a: [Math.min(uT, lu), lv], b: [Math.max(uT, lu), lv], nilai: Math.abs(lu - uT), geser: 0, jenis: 'throw', awalan: 'L = ' });
      rantai([k.v0, sb.v0, sb.v1, k.v1], (a, b) => ({ a: [uT, a], b: [uT, b], nilai: b - a, geser: -arahLuar * J * 0.8, jenis: 'gambar' }));
      if (acuan.lantai.length) {
        const f = kotakDari(acuan.lantai);
        rantai([uT, f.u0, f.u1], (a, b) => ({ a: [a, k.v1], b: [b, k.v1], nilai: b - a, geser: J * 0.8, jenis: 'gambar' }));
      }
    } else {
      const vT = pd.sisi === 'lantai' ? k.v1 : k.v0;
      ukur.push({ a: [lu, lv], b: [lu, vT], nilai: Math.abs(vT - lv), geser: 0, jenis: 'throw', awalan: 'L = ' });
      rantai([k.u0, sb.u0, sb.u1, k.u1], (a, b) => ({ a: [a, vT], b: [b, vT], nilai: b - a, geser: (pd.sisi === 'lantai' ? 1 : -1) * J * 0.8, jenis: 'gambar' }));
    }
  }

  const jumlah = new Map<string, number>();
  for (const x of tb) jumlah.set(x.p.nama, (jumlah.get(x.p.nama) ?? 0) + 1);
  const label: Label2D[] = [...jumlah].flatMap(([nama, n]) => {
    const id = (acuan?.x.p.nama === nama ? acuan.x.p.id : tb.find(x => x.p.nama === nama)?.p.id) ?? '';
    const bk = dasar.bentuk.find(b => b.id === id)?.kotak;
    return bk && !tb.find(x => x.p.id === id)?.p.sembunyiLabel
      ? [{ id, teks: n > 1 ? `${nama} · ${n} unit` : nama, p: [kiri ? bk.u0 : bk.u1, bk.v1 + J * 0.6] as T2, rata: kiri ? 'start' as const : 'end' as const }] : [];
  });
  const layar = dasar.label.filter(l => !tb.some(x => x.p.id === l.id));

  const titik = [[k.u0, k.v0], [k.u1, k.v1]] as T2[];
  for (const b of dasar.bentuk) titik.push(...b.poligon);
  for (const s of sinar) titik.push(...s.poligon);
  for (const g of dasar.penggaris) titik.push(g.a, g.b);
  const kb = kotakDari(titik), m = J * 2.6;
  return {
    ...dasar, judul: pd.judul, ruang: [k], sinar, ukur, bantu, label: [...label, ...layar],
    batas: { u0: kb.u0 - m, u1: kb.u1 + m, v0: kb.v0 - m, v1: kb.v1 + m },
  };
}

export function gambar2D(pd: Pandang2D, ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = semuaTampil, acuanId?: string | null): Tampak2D {
  return pd.sisi ? potongan2D(pd, ruang, semua, tampil, acuanId) : { ...tampak2D(pd.arah, ruang, semua, tampil), judul: pd.judul };
}
