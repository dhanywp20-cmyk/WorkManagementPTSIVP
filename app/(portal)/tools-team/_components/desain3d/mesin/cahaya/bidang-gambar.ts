import { f } from '../../../bersama/Ui';
import {
  jumlahDalamSinar, keGambar, kontrasProyektor, kotakGrid, sisiTampil, warnaSah, type Blending, type CahayaDiPermukaan,
} from '../../inti';
import { BAHAN_CAHAYA, type BidangGambar, type KonteksSinar } from './konteks-sinar';
import { kontenProyektor, type MasukanLampu } from './proyektor-nyata';
import {
  gambarGridCahaya, gambarTeksCahaya, geserKeTerlihat, kotakTerlihat, TINGGI_HURUF, type BlokTeks,
} from './teks-cahaya';

export type UjiHalang = Map<string, (u: number, v: number) => boolean>;
type SisiBlend = MasukanLampu['blend'];

export function catatUkuranCahaya({ k: { setUkuranCahaya } }: KonteksSinar, bidangGambar: BidangGambar[]) {
  const mm = (n: number) => Math.round(n * 1000) / 1000;
  const ukuran: Record<string, CahayaDiPermukaan> = {};
  for (const bg of bidangGambar) ukuran[bg.p.id] = { lebar: mm(bg.lebar), tinggi: mm(bg.tinggi), permukaan: bg.permukaan };
  setUkuranCahaya(v => (JSON.stringify(v) === JSON.stringify(ukuran) ? v : ukuran));
}

function sisiBlending(bg: BidangGambar, blending: Blending[]): SisiBlend {
  let kiri = 0, kanan = 0, atas = 0, bawah = 0;
  for (const b of blending) {
    if (b.a !== bg.p.id && b.b !== bg.p.id) continue;
    const g = keGambar(bg.L, b.tengah), porsi = Math.min(0.6, (b.a === bg.p.id ? b.persenA : b.persenB) / 100);
    if (!g) continue;
    if (b.arah === 'kiri-kanan') { if (g.u < 0) kiri = Math.max(kiri, porsi); else kanan = Math.max(kanan, porsi); }
    else if (g.v > 0) atas = Math.max(atas, porsi); else bawah = Math.max(bawah, porsi);
  }
  return { kiri, kanan, atas, bawah };
}

function lampuBidang({ m, k, maskDari }: KonteksSinar, bg: BidangGambar, blend: SisiBlend, ujiHalang: UjiHalang, kunciHalang: string): MasukanLampu {
  const { benda, ruang, gridSinar, gambarLayar } = k;
  const kt = kontenProyektor(m.THREE, bg.p, gridSinar, bg.lebar, bg.tinggi, gambarLayar.current);
  const kp = kontrasProyektor(bg.p, benda, ruang, 15);
  const halang = ujiHalang.get(bg.p.id);
  return {
    p: bg.p, L: bg.L, normal: bg.normal, pusat: bg.pusat, lebar: bg.lebar, tinggi: bg.tinggi,
    luxAmbien: kp.cahaya.total, luxGambar: kp.luxGambar, silau: kp.silau.rasio,
    konten: kt.sumber, kunciKonten: kt.kunci, mati: kt.mati, blend, mask: bg.p.maskBidang ? maskDari() : null,
    penghalang: jumlahDalamSinar(bg.p, benda), halang: halang ? { kunci: kunciHalang, uji: halang } : null,
  };
}

function gambarCahayaBidang({ m, k: { gridSinar }, menyeret }: KonteksSinar, bg: BidangGambar) {
  const { THREE, grupBantu } = m;
  const grid = gridSinar && !menyeret;
  if (!bg.isi) {
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(bg.pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(bg.uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(bg.warnaTitik, 3));
    const gambar = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      ...BAHAN_CAHAYA,
      vertexColors: true,
      opacity: bg.opasitas * (grid ? 0.45 : 1),
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }));
    gambar.renderOrder = 2; grupBantu.add(gambar);
  }
  if (grid) {
    const kg = kotakGrid(bg.lebar, bg.tinggi, bg.p.gridKolom);
    const wg = warnaSah(bg.p.warnaGrid);
    gambarGridCahaya(m, bg.pos, bg.uv, wg ? new THREE.Color(wg) : bg.tepi, kg.kolom, kg.baris);
  }
}

function tulisBidang({ m }: KonteksSinar, bg: BidangGambar, blend: SisiBlend) {
  const { teks } = bg;
  if (!teks) return;
  const hl = TINGGI_HURUF * 1.28, ws = 0.09, hs = hl + 0.012, tepi = 0.01;
  const pojok = (i: number, x: number, y: number, kanan: boolean, tampil: boolean): BlokTeks | null =>
    tampil && teks.lux[i] !== null ? { x, y, w: ws, h: hs, baris: [`${f(teks.lux[i]!, 0)} lx`], kanan } : null;
  const sd = sisiTampil(bg.L.putar, blend), kiriAtas = !sd.kiri && !sd.atas;
  const blok = [
    pojok(0, tepi, tepi, false, kiriAtas),
    pojok(1, 1 - tepi - ws, tepi, true, !sd.kanan && !sd.atas),
    pojok(2, tepi, 1 - tepi - hs, false, !sd.kiri && !sd.bawah),
    pojok(3, 1 - tepi - ws, 1 - tepi - hs, true, !sd.kanan && !sd.bawah),
    { x: Math.min(0.5, tepi + sd.kiri), y: Math.min(0.5, (kiriAtas ? tepi + hs : tepi) + sd.atas), w: 0.24, h: hl * teks.info.length + 0.012, baris: teks.info, tebalPertama: true },
  ];
  const kotak = kotakTerlihat(teks.uv);
  const ARAH: [1 | -1, 1 | -1][] = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 1]];
  const terlihat = blok.map((b, i) => (b ? geserKeTerlihat(b, kotak, ARAH[i][0], ARAH[i][1]) : null)).filter((b): b is BlokTeks => !!b);
  gambarTeksCahaya(m, teks.pos, teks.uv, terlihat);
}

export function gambarBidang(k: KonteksSinar, daftar: BidangGambar[], blending: Blending[], ujiHalang: UjiHalang): MasukanLampu[] {
  const { benda, ruang } = k.k;
  const kunciHalang = JSON.stringify([ruang, benda], (_k, v: unknown) => (typeof v === 'string' && v.length > 200 ? v.length : v));
  const lampu: MasukanLampu[] = [];
  for (const bg of daftar) {
    const blend = sisiBlending(bg, blending);
    if (k.gambarNyata && bg.p.konten !== 'mati') lampu.push(lampuBidang(k, bg, blend, ujiHalang, kunciHalang));
    if (!bg.pos.length) continue;
    if (!k.nyata) gambarCahayaBidang(k, bg);
    tulisBidang(k, bg, blend);
  }
  return lampu;
}
