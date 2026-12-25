import type * as T from 'three';
import type { KeadaanDesain } from '../useKeadaanDesain';
import { buatPenjagaBayangan } from './cahaya/bayangan-hemat';
import { hindariTumpuk } from './garis/label';
import { batasDunia } from './kamera';
import type { Panggung } from './panggung';
import type { Terbang } from './tipe';

const JEDA_TUMPUK = 150;

function penggerakKamera(THREE: typeof T, { kamera, orbit }: Panggung, ruangRef: KeadaanDesain['ruangRef']) {
  const vT = new THREE.Vector3(), vS = new THREE.Vector3(), sf = new THREE.Spherical();
  const terbang = (tb: Terbang): boolean => {
    const k = Math.min(1, (performance.now() - tb.mulai) / tb.durasi);
    const e = 1 - (1 - k) ** 3;
    const dTheta = Math.atan2(Math.sin(tb.s1.theta - tb.s0.theta), Math.cos(tb.s1.theta - tb.s0.theta));
    vT.lerpVectors(tb.t0, tb.t1, e);
    sf.set(tb.s0.radius + (tb.s1.radius - tb.s0.radius) * e, tb.s0.phi + (tb.s1.phi - tb.s0.phi) * e, tb.s0.theta + dTheta * e);
    orbit.target.copy(vT);
    kamera.position.copy(vT).add(vS.setFromSpherical(sf));
    return k >= 1;
  };
  const jagaBatas = () => {
    const bt = batasDunia(ruangRef.current);
    const ls = Math.max(3, Math.max(bt.x, bt.z) * 0.5);
    vT.set(Math.min(bt.x + ls, Math.max(-ls, orbit.target.x)), Math.min(bt.t + ls, Math.max(-0.5, orbit.target.y)), Math.min(bt.z + ls, Math.max(-ls, orbit.target.z)));
    if (!vT.equals(orbit.target)) { vS.subVectors(vT, orbit.target); orbit.target.add(vS); kamera.position.add(vS); }
  };
  return { terbang, jagaBatas };
}

export function jalankanPutaran(THREE: typeof T, panggung: Panggung, wadah: HTMLElement, { mesin, ruangRef }: Pick<KeadaanDesain, 'mesin' | 'ruangRef'>) {
  const { renderer, labelRenderer, scene, kamera, orbit } = panggung;
  const { terbang, jagaBatas } = penggerakKamera(THREE, panggung, ruangRef);
  const jagaBayangan = buatPenjagaBayangan(renderer, scene);
  let jalan = true, tumpukTerakhir = 0;
  const putar = () => {
    if (!jalan) return;
    if (!wadah.clientWidth) { requestAnimationFrame(putar); return; }
    const tb = mesin.current?.terbang;
    if (!tb) jagaBatas();
    else if (terbang(tb) && mesin.current) mesin.current.terbang = null;
    if (orbit.maxPolarAngle > Math.PI / 2 && kamera.position.y < 0.15) kamera.position.y = 0.15;
    orbit.update(); jagaBayangan(); renderer.render(scene, kamera); labelRenderer.render(scene, kamera);
    const kini = performance.now();
    if (kini - tumpukTerakhir > JEDA_TUMPUK) { tumpukTerakhir = kini; if (mesin.current) hindariTumpuk(labelRenderer.domElement, mesin.current); }
    requestAnimationFrame(putar);
  };
  putar();
  return () => { jalan = false; };
}
