import type * as T from 'three';
import { aturTampakPlafon } from '../bangun/plafon';
import { pasangPatchProyektor } from './cahaya/proyektor-nyata';
import { buangAdegan, lingkunganSimetris } from './lingkungan';
import type { ModulTiga } from './muat-modul';

function buatRenderer({ THREE, CSS2DRenderer }: ModulTiga, wadah: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setClearColor(0xe2e8f0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  wadah.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.style.position = 'absolute';
  labelRenderer.domElement.style.inset = '0';
  labelRenderer.domElement.style.pointerEvents = 'none';
  labelRenderer.domElement.style.zIndex = '0';
  wadah.appendChild(labelRenderer.domElement);
  return { renderer, labelRenderer };
}

function buatLampu(THREE: typeof T, scene: T.Scene) {
  const matahari = new THREE.DirectionalLight(0xffffff, 1.6);
  matahari.position.set(6, 10, 8);
  matahari.target.position.set(6, 0, 3);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.camera.left = -16; matahari.shadow.camera.right = 16;
  matahari.shadow.camera.top = 16; matahari.shadow.camera.bottom = -16;
  matahari.shadow.bias = -0.0005;
  scene.add(matahari, matahari.target);
  const langit = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.35);
  scene.add(langit);
  return { matahari, langit };
}

function buatOrbit({ OrbitControls }: ModulTiga, kamera: T.PerspectiveCamera, kanvas: HTMLCanvasElement) {
  const orbit = new OrbitControls(kamera, kanvas);
  orbit.enableDamping = true; orbit.dampingFactor = 0.12;
  orbit.maxPolarAngle = Math.PI / 2 - 0.02;
  orbit.screenSpacePanning = true;
  orbit.zoomToCursor = true;
  orbit.minDistance = 0.4; orbit.maxDistance = 80;
  return orbit;
}

export function buatPanggung(modul: ModulTiga, wadah: HTMLElement) {
  const { THREE, RoomEnvironment } = modul;
  pasangPatchProyektor(THREE);
  const { renderer, labelRenderer } = buatRenderer(modul, wadah);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ruangPantul = new RoomEnvironment(), pantul = lingkunganSimetris(THREE, ruangPantul);
  scene.environment = pmrem.fromScene(pantul, 0.04).texture;
  buangAdegan(pantul); ruangPantul.dispose();
  const lampu = buatLampu(THREE, scene);
  const kamera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
  const orbit = buatOrbit(modul, kamera, renderer.domElement);

  const grupRuang = new THREE.Group(), grupBenda = new THREE.Group(), grupBantu = new THREE.Group(), grupBayang = new THREE.Group(), grupPlafon = new THREE.Group();
  scene.add(grupRuang, grupBenda, grupBantu, grupBayang, grupPlafon);
  scene.onBeforeRender = ((_r: unknown, _s: unknown, k: T.Camera) => aturTampakPlafon(grupPlafon, k)) as unknown as T.Scene['onBeforeRender'];

  const buang = () => {
    pmrem.dispose();
    scene.traverse(o => {
      const mesh = o as T.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const mat of mats) {
        for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
        mat.dispose();
      }
    });
    if (scene.environment instanceof THREE.Texture) scene.environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove(); labelRenderer.domElement.remove();
  };

  return { renderer, labelRenderer, scene, kamera, orbit, lampu, grupRuang, grupBenda, grupBantu, grupBayang, grupPlafon, buang };
}

export type Panggung = ReturnType<typeof buatPanggung>;
