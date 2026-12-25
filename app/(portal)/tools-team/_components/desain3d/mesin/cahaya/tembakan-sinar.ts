import type * as T from 'three';
import { permukaanUtama, type Benda } from '../../inti';
import { buatPenembak, type Penembak } from '../penembak';
import type { Mesin } from '../tipe';

export const BIDANG_PROYEKSI = new Set<Benda['jenis']>(['layar', 'bidang']);
const BIDANG_TEKS = new Set<Benda['jenis']>(['layar', 'bidang', 'objek', 'model']);
export const ANGKAT = 0.008;

export interface Kena { p: T.Vector3; id: string | null; n: T.Vector3 | null; kunci: string; cos: number }

export function sePermukaan(a: Kena, b: Kena): boolean {
  if (!a.n || !b.n) return a.kunci === b.kunci;
  const d = a.n.dot(b.n);
  if (a.kunci === b.kunci) return d > 0.7;
  return d > 0.995 && Math.abs(a.n.x * (b.p.x - a.p.x) + a.n.y * (b.p.y - a.p.y) + a.n.z * (b.p.z - a.p.z)) < 0.02;
}

export function buatTembakan(m: Mesin, benda: Benda[]) {
  const { THREE } = m;
  const jenisDari = new Map(benda.map(b => [b.id, b.jenis]));
  const sasaranTeks = [...m.grupRuang.children, ...m.grupBenda.children.filter(o => {
    const j = jenisDari.get(o.userData.id as string);
    return !!j && BIDANG_TEKS.has(j);
  })];

  const idMesh = new Map<string, string | null>();
  const idDari = (mesh: T.Object3D) => {
    let id = idMesh.get(mesh.uuid);
    if (id === undefined) {
      let o: T.Object3D | null = mesh;
      while (o && !o.userData.id) o = o.parent;
      id = (o?.userData.id as string | undefined) ?? null; idMesh.set(mesh.uuid, id);
    }
    return id;
  };
  const tembakRinci = (O: T.Vector3, arah: T.Vector3, tembakan: Penembak): Kena | null => {
    const hit = tembakan(O, arah);
    if (!hit) return null;
    const n = hit.normal;
    if (n && n.dot(arah) > 0) n.negate();
    const p = n ? hit.titik.clone().addScaledVector(n, ANGKAT) : hit.titik.clone().addScaledVector(arah, -0.012);
    return { p, id: idDari(hit.mesh), n, kunci: hit.mesh.uuid, cos: n ? -n.dot(arah) : 1 };
  };
  let penembakTeks: Penembak | null = null;
  const tembakTeks = () => (penembakTeks ??= buatPenembak(THREE, sasaranTeks));
  const diBenda = (id: string | null) => !!id && !BIDANG_PROYEKSI.has(jenisDari.get(id) ?? 'objek');
  const diBidang = (id: string | null) => !!id && BIDANG_PROYEKSI.has(jenisDari.get(id) ?? 'objek');
  const namaBenda = new Map(benda.map(b => [b.id, b.nama]));
  const namaPermukaan = (kenaId: (string | null)[]) => {
    const id = permukaanUtama(kenaId, x => BIDANG_TEKS.has(jenisDari.get(x) ?? 'kursi'));
    return id ? namaBenda.get(id) ?? null : null;
  };

  return { tembakRinci, idDari, tembakTeks, diBenda, diBidang, namaPermukaan };
}

export type Tembakan = ReturnType<typeof buatTembakan>;
