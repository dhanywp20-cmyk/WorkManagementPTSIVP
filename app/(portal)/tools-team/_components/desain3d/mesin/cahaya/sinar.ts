import type * as T from 'three';
import { kunciBidangMask, ronaProyektor, ujiKenaBidang, warnaSinarProyektor, type Benda, type Blending } from '../../inti';
import type { Mesin } from '../tipe';
import { catatUkuranCahaya, gambarBidang, type UjiHalang } from './bidang-gambar';
import { bidikProyektor, dataBlendingDari } from './bidikan-proyektor';
import { gambarBlending, type DataBlend } from './blending';
import { gambarCahayaBenda, type SumberCahaya } from './cahaya-benda';
import { bangunJalaCahaya } from './jala-cahaya';
import { gambarKerucut } from './kerucut-sinar';
import { BAHAN_CAHAYA, type BidangGambar, type KeadaanSinar, type KonteksSinar } from './konteks-sinar';
import { aturLampuProyektor, batasProyektorNyata, type MasukanLampu } from './proyektor-nyata';
import { BIDANG_PROYEKSI, buatTembakan } from './tembakan-sinar';
import { ukurGambar } from './ukuran-gambar';

type TulisLabel = (teks: string, pos: T.Vector3, dy?: -1 | 1) => void;

interface HasilSinar {
  dataBlend: DataBlend[];
  sumberCahaya: SumberCahaya[];
  bidangGambar: BidangGambar[];
  bendaTersinari: Set<string>;
  ujiHalang: UjiHalang;
}

function siapkanKonteks(m: Mesin, k: KeadaanSinar): KonteksSinar | null {
  const { THREE } = m;
  const { benda, sinar, tampilBlending, setInfoBlending, sinarNyata } = k;
  const daftarProj = benda.filter(p => p.jenis === 'proyektor');
  const menyala = daftarProj.filter(p => p.konten !== 'mati');
  const gambarNyata = sinar && daftarProj.length > 0 && menyala.length <= batasProyektorNyata(m), nyata = gambarNyata && sinarNyata;
  const hitungBlend = (tampilBlending || gambarNyata) && daftarProj.length >= 2;
  if (!hitungBlend) setInfoBlending(v => (v.length ? [] : v));
  if (!gambarNyata) aturLampuProyektor(m, []);
  if (!(sinar || hitungBlend) || !daftarProj.length) return null;

  m.scene.updateMatrixWorld(true);
  const menyeret = m.gizmo.dragging, kasar = menyeret || !!m.kasarPaksa;
  const NX = kasar ? 12 : 24, NY = kasar ? 7 : 14;
  const banyak = daftarProj.length > 4, redam = banyak ? 0.35 : 1;
  const bahanKerucut = new THREE.MeshBasicMaterial({ ...BAHAN_CAHAYA, vertexColors: true, side: THREE.DoubleSide });
  let maskBidang: MasukanLampu['mask'] = null;
  const maskDari = () => (maskBidang ??= { uji: benda.filter(b => BIDANG_PROYEKSI.has(b.jenis)).map(ujiKenaBidang), kunci: kunciBidangMask(benda) });
  return {
    m, k, daftarProj, gambarNyata, nyata, hitungBlend, menyeret, kasar, NX, NY, banyak, redam, bahanKerucut, maskDari,
    ...buatTembakan(m, benda),
  };
}

function namaiProyektor({ m, k }: KonteksSinar, p: Benda, labelP: TulisLabel) {
  if (!k.ukur || (k.labelProduk && !p.sembunyiLabel)) return;
  const diPlafon = p.elev + p.h > k.plafonDi(p.x) - 0.35;
  const y = diPlafon ? Math.max(0.3, p.elev - 0.02) : p.elev + p.h + 0.02;
  labelP(p.nama, new m.THREE.Vector3(p.x, y, p.z), diPlafon ? 1 : -1);
}

function sorotProyektor(k: KonteksSinar, p: Benda, idx: number, hasil: HasilSinar, labelP: TulisLabel) {
  const { THREE } = k.m;
  const { sinar } = k.k;
  const b = bidikProyektor(k, p);
  const { O, sn, Lp, kenaId, tembakIni, arahUV } = b;
  hasil.ujiHalang.set(p.id, (u, v) => { const h = tembakIni(O, arahUV(u, v)); return !!h && k.diBenda(k.idDari(h.mesh)); });
  for (const id of kenaId) if (k.diBenda(id)) hasil.bendaTersinari.add(id!);
  if (k.hitungBlend) hasil.dataBlend.push(dataBlendingDari(k, b));

  const warna = new THREE.Color(warnaSinarProyektor(p, idx, k.daftarProj.length));
  const adaIsi = k.gambarNyata && p.konten !== 'mati';
  if (sinar && !k.nyata && !adaIsi) {
    const kuat = (sn.layar ? 0.8 : 1) * (k.banyak ? 0.6 : 1);
    hasil.sumberCahaya.push({ O, L: Lp, sasaran: b.sasaran, kuat, warna: [warna.r, warna.g, warna.b] });
  }
  const pusatGambar = k.tembakRinci(O, arahUV(0, 0).clone(), tembakIni);
  const jala = bangunJalaCahaya(k, b, warna, pusatGambar);
  if (!sinar) return;

  const warnaTepi = p.warnaSinar ? warna.clone().offsetHSL(0, 0.1, -0.18) : new THREE.Color().setHSL(ronaProyektor(idx), 0.9, 0.55);
  gambarKerucut(k, b, warna, warnaTepi);
  hasil.bidangGambar.push({
    p, isi: adaIsi, L: Lp, ...jala, ...ukurGambar(k, b), warna, tepi: warnaTepi,
    normal: pusatGambar?.n ?? null, pusat: pusatGambar?.p.clone() ?? null,
    permukaan: sn.layar ? null : k.namaPermukaan(kenaId),
    opasitas: (sn.layar ? 0.26 : 0.34) * (k.banyak ? 0.6 : 1),
  });
  namaiProyektor(k, p, labelP);
}

export function gambarSinar(m: Mesin, keadaan: KeadaanSinar, labelP: TulisLabel) {
  const k = siapkanKonteks(m, keadaan);
  if (!k) return;
  const { sinar, setInfoBlending, detailBlending, tampilBlending } = keadaan;
  const hasil: HasilSinar = {
    dataBlend: [], sumberCahaya: [], bidangGambar: [], bendaTersinari: new Set(), ujiHalang: new Map(),
  };
  k.daftarProj.forEach((p, idx) => sorotProyektor(k, p, idx, hasil, labelP));

  if (sinar && !k.nyata && hasil.sumberCahaya.length && hasil.bendaTersinari.size) {
    const akar = [...hasil.bendaTersinari].map(id => m.cache.get(id)?.obj).filter((o): o is T.Object3D => !!o);
    gambarCahayaBenda(m, hasil.sumberCahaya, akar, k.kasar);
  }
  const blending: Blending[] = k.hitungBlend
    ? gambarBlending(m, hasil.dataBlend, setInfoBlending, detailBlending, tampilBlending) : [];
  if (!k.kasar) catatUkuranCahaya(k, hasil.bidangGambar);
  const lampu = gambarBidang(k, hasil.bidangGambar, blending, hasil.ujiHalang);
  if (k.gambarNyata) k.bahanKerucut.opacity = Math.sqrt(aturLampuProyektor(m, lampu, k.kasar, k.menyeret));
}
