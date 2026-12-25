import type * as T from 'three';
import type { Ruang } from '../../inti';
import { batasDunia } from '../kamera';
import type { Mesin } from '../tipe';

const ARAH: [number, number, number] = [0, 1, 0];

export function pasMatahari(m: Mesin, ruang: Ruang) {
  const { THREE } = m;
  const L = m.lampu.matahari as T.DirectionalLight;
  const bt = batasDunia(ruang);
  const pusat = new THREE.Vector3(bt.x / 2, 0, bt.z / 2);
  const diag = Math.hypot(bt.x, bt.z, bt.t);
  m.jangkauan = diag;
  const arah = new THREE.Vector3(...ARAH).normalize(), atas = new THREE.Vector3(0, 0, -1);
  L.target.position.copy(pusat);
  L.position.copy(pusat).addScaledVector(arah, diag + 5);
  L.updateMatrixWorld(); L.target.updateMatrixWorld();

  const lihat = new THREE.Matrix4().lookAt(L.position, pusat, atas);
  const keKamera = new THREE.Matrix4().makeTranslation(L.position.x, L.position.y, L.position.z).multiply(lihat).invert();
  let x = 0, y = 0, dekat = Infinity, jauh = 0;
  const v = new THREE.Vector3(), tepi = 0.6;
  for (const px of [-tepi, bt.x + tepi]) for (const py of [0, bt.t + 0.2]) for (const pz of [-tepi, bt.z + tepi]) {
    v.set(px, py, pz).applyMatrix4(keKamera);
    x = Math.max(x, Math.abs(v.x)); y = Math.max(y, Math.abs(v.y));
    dekat = Math.min(dekat, -v.z); jauh = Math.max(jauh, -v.z);
  }
  const k = L.shadow.camera as T.OrthographicCamera;
  k.up.copy(atas);
  k.left = -x; k.right = x; k.top = y; k.bottom = -y;
  k.near = Math.max(0.1, dekat - 1); k.far = jauh + 1;
  k.updateProjectionMatrix();

  const span = Math.max(2 * x, 2 * y);
  const ukuran = Math.min(m.renderer.capabilities.maxTextureSize, span <= 20 ? 2048 : 4096);
  if (L.shadow.mapSize.x !== ukuran) {
    L.shadow.mapSize.set(ukuran, ukuran);
    L.shadow.map?.dispose(); (L.shadow as unknown as { map: unknown }).map = null;
  }
  L.shadow.normalBias = Math.max(0.01, (span / ukuran) * 1.5);
  L.shadow.bias = -0.0004;
  m.renderer.shadowMap.needsUpdate = true;
}
