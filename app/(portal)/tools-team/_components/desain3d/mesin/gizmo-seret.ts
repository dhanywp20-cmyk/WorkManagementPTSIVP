import type * as T from 'three';
import { sesuaikanTinggi } from '../bangun';
import { daftarRuang, ikutUtama, jepitProyektor, magnet, ruangDari, tampilDi } from '../inti';
import type { KeadaanDesain } from '../useKeadaanDesain';
import { batasDunia } from './kamera';
import type { ModulTiga } from './muat-modul';
import type { Panggung } from './panggung';

type KeadaanSeret = Pick<KeadaanDesain, 'bendaRef' | 'pilihLainRef' | 'ruangRef' | 'sembunyiRef' | 'setBenda' | 'snapRef' | 'sumbuGeserRef'>;

export function pasangGizmo({ THREE, TransformControls }: ModulTiga, panggung: Panggung, wadah: HTMLElement, keadaan: KeadaanSeret) {
  const { renderer, scene, kamera, orbit } = panggung;
  const { bendaRef, pilihLainRef, ruangRef, sembunyiRef, setBenda, snapRef, sumbuGeserRef } = keadaan;
  let tundaSeret: { id: string; x: number; z: number; rot: number; elev: number } | null = null, frameSeret = 0;
  const kirimSeret = () => {
    frameSeret = 0;
    const t = tundaSeret; tundaSeret = null; if (!t) return;
    setBenda(bs => {
      const lama = bs.find(b => b.id === t.id); if (!lama) return bs;
      const pos = { x: t.x, z: t.z, rot: t.rot, elev: t.elev };
      const satu = bs.map(b => (b.id === t.id ? { ...b, ...pos } : b));
      return pilihLainRef.current.length ? ikutUtama(satu, pilihLainRef.current, lama, pos) : satu;
    });
  };

  const gizmo = new TransformControls(kamera, renderer.domElement);
  gizmo.setSize(0.8);
  gizmo.addEventListener('dragging-changed', (e: { value: unknown }) => {
    orbit.enabled = !e.value;
    wadah.toggleAttribute('data-seret', !!e.value);
    if (!e.value && frameSeret) { cancelAnimationFrame(frameSeret); kirimSeret(); }
  });
  gizmo.addEventListener('objectChange', () => {
    const o = gizmo.object; if (!o?.userData.id) return;
    const r = ruangRef.current;
    const bt = batasDunia(r);
    const b0 = bendaRef.current.find(b => b.id === o.userData.id); if (!b0) return;
    const proyektor = b0.jenis === 'proyektor';
    const jepitX = (v: number) => (proyektor ? v : Math.min(bt.x, Math.max(0, v)));
    const jepitZ = (v: number) => (proyektor ? v : Math.min(bt.z, Math.max(0, v)));
    let x = Math.round(jepitX(o.position.x) * 1000) / 1000;
    let z = Math.round(jepitZ(o.position.z) * 1000) / 1000;
    if ((gizmo as unknown as { mode: string }).mode === 'translate' && snapRef.current.magnet) {
      const ikut = new Set([o.userData.id as string, ...pilihLainRef.current]);
      const mg = magnet({ ...b0, x, z }, bendaRef.current.filter(b => !ikut.has(b.id) && tampilDi(b, sembunyiRef.current)));
      x = jepitX(mg.x); z = jepitZ(mg.z);
    }
    const muka = new THREE.Vector3(0, 0, 1).applyQuaternion(o.quaternion);
    const sudut = Math.atan2(muka.x, muka.z);
    o.rotation.set(0, sudut, 0);
    const rot = ((Math.round((sudut * 180) / Math.PI) % 360) + 360) % 360;
    const plafon = daftarRuang(r)[ruangDari(r, Math.min(bt.x, Math.max(0, x)))]?.t ?? r.t;
    let elev = Math.round(Math.min(Math.max(0, plafon - b0.h), Math.max(0, o.position.y)) * 100) / 100;
    if (proyektor) {
      const j = jepitProyektor({ ...b0, x, z, rot, elev: Math.max(0, o.position.y) }, bt.x, bt.z, plafon);
      x = Math.round(j.x * 1000) / 1000; z = Math.round(j.z * 1000) / 1000; elev = Math.round(j.elev * 100) / 100;
    }
    o.position.set(x, elev, z);
    sesuaikanTinggi(o, { ...b0, elev }, plafon);
    tundaSeret = { id: o.userData.id as string, x, z, rot, elev };
    if (!frameSeret) frameSeret = requestAnimationFrame(kirimSeret);
  });
  gizmo.addEventListener('mouseUp', () => {
    const s = String((gizmo as unknown as { axis?: string | null }).axis ?? '');
    if (s === 'X' || s === 'Z') sumbuGeserRef.current = s === 'X' ? 'x' : 'z';
  });
  scene.add(gizmo.getHelper ? gizmo.getHelper() : (gizmo as unknown as T.Object3D));
  return gizmo;
}

export type Gizmo = ReturnType<typeof pasangGizmo>;
