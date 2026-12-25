import type * as T from 'three';
import type { Benda, Lensa } from '../../inti';
import type { KeadaanDesain } from '../../useKeadaanDesain';
import type { MasukanLampu } from './proyektor-nyata';
import type { Tembakan } from './tembakan-sinar';
import type { Mesin } from '../tipe';

export type KeadaanSinar = Pick<KeadaanDesain, 'benda' | 'ruang' | 'sinar' | 'ukur' | 'labelProduk' | 'plafonDi'
  | 'tampilBlending' | 'detailBlending' | 'gridSinar' | 'teksSinar' | 'setInfoBlending' | 'setUkuranCahaya'
  | 'sinarNyata' | 'gambarLayar'>;

export interface KonteksSinar extends Tembakan {
  m: Mesin;
  k: KeadaanSinar;
  daftarProj: Benda[];
  gambarNyata: boolean;
  nyata: boolean;
  hitungBlend: boolean;
  menyeret: boolean;
  kasar: boolean;
  NX: number;
  NY: number;
  banyak: boolean;
  redam: number;
  bahanKerucut: T.MeshBasicMaterial;
  maskDari: () => NonNullable<MasukanLampu['mask']>;
}

export interface TeksBidang { info: string[]; lux: (number | null)[]; pos: number[]; uv: number[] }

export interface BidangGambar {
  p: Benda;
  isi: boolean;
  L: Lensa;
  pos: number[];
  uv: number[];
  warnaTitik: number[];
  opasitas: number;
  warna: T.Color;
  tepi: T.Color;
  lebar: number;
  tinggi: number;
  permukaan: string | null;
  teks: TeksBidang | null;
  normal: T.Vector3 | null;
  pusat: T.Vector3 | null;
}

export const BAHAN_CAHAYA = { transparent: true, depthWrite: false, toneMapped: false };
