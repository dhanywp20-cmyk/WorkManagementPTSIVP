'use client';
import { useEffect } from 'react';
import { sesuaikanTinggi } from '../bangun';
import { aturTampakPlafon } from '../bangun/plafon';
import { daftarRuang, ikutUtama, jepitProyektor, magnet, ruangDari, tampilDi, togglePilih } from '../inti';
import type * as T from 'three';
import type { KeadaanDesain } from '../useKeadaanDesain';
import { kenaPermukaan } from './kena';
import { buangAdegan, lingkunganSimetris } from './lingkungan';
import type { Mesin } from './tipe';
import { batasDunia, terbangKe } from './kamera';
import { hindariTumpuk } from './label';
import { pasangPatchProyektor } from './proyektorNyata';
import { buatPenjagaBayangan } from './bayanganHemat';
import { gambarPratinjauUkur } from './presisi';

export function useMesin(K: KeadaanDesain) {
  const { bukaAtur, bendaRef, dariToggle, gambarLayar, klikUkurRef, sembunyiRef, snapRef, sumbuGeserRef, mesin, modeBanyakRef, modeSeret, pilihLainRef, pilihRef, ruangRef, setBenda, setGalat, setPilih, setPilihLain, setSiap, siap, wadahRef } = K;
  useEffect(() => {
    let hidup = true;
    let bersihkan = () => {};
    (async () => {
      try {
        const THREE = await import('three');
        const [{ OrbitControls }, { TransformControls }, { RoomEnvironment }, { CSS2DRenderer, CSS2DObject }, { GLTFExporter }, { GLTFLoader }] = await Promise.all([
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/controls/TransformControls.js'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
          import('three/examples/jsm/renderers/CSS2DRenderer.js'),
          import('three/examples/jsm/exporters/GLTFExporter.js'),
          import('three/examples/jsm/loaders/GLTFLoader.js'),
        ]);
        const wadah = wadahRef.current;
        if (!hidup || !wadah) return;

        pasangPatchProyektor(THREE);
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

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const ruangPantul = new RoomEnvironment(), pantul = lingkunganSimetris(THREE, ruangPantul);
        scene.environment = pmrem.fromScene(pantul, 0.04).texture;
        buangAdegan(pantul); ruangPantul.dispose();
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

        const kamera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
        const orbit = new OrbitControls(kamera, renderer.domElement);
        orbit.enableDamping = true; orbit.dampingFactor = 0.12;
        orbit.maxPolarAngle = Math.PI / 2 - 0.02;
        orbit.screenSpacePanning = true;
        orbit.zoomToCursor = true;
        orbit.minDistance = 0.4; orbit.maxDistance = 80;
        orbit.addEventListener('start', () => { if (mesin.current) mesin.current.terbang = null; });

        const gizmo = new TransformControls(kamera, renderer.domElement);
        gizmo.setSize(0.8);
        gizmo.addEventListener('dragging-changed', (e: { value: unknown }) => {
          orbit.enabled = !e.value;
          wadah.toggleAttribute('data-seret', !!e.value);
          if (!e.value && frameSeret) { cancelAnimationFrame(frameSeret); kirimSeret(); }
        });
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

        const grupRuang = new THREE.Group(), grupBenda = new THREE.Group(), grupBantu = new THREE.Group(), grupBayang = new THREE.Group(), grupPlafon = new THREE.Group();
        scene.add(grupRuang, grupBenda, grupBantu, grupBayang, grupPlafon);
        scene.onBeforeRender = ((_r: unknown, _s: unknown, k: T.Camera) => aturTampakPlafon(grupPlafon, k)) as unknown as T.Scene['onBeforeRender'];

        mesin.current = {
          THREE, renderer, labelRenderer, scene, kamera, orbit,
          gizmo: gizmo as unknown as Mesin['gizmo'], grupRuang, grupBenda, grupBantu, grupBayang, grupPlafon, lampu: { matahari, langit },
          CSS2DObject: CSS2DObject as unknown as Mesin['CSS2DObject'],
          GLTFExporter: GLTFExporter as unknown as Mesin['GLTFExporter'],
          GLTFLoader: GLTFLoader as unknown as Mesin['GLTFLoader'],
          cache: new Map(),
          terbang: null,
        };

        const atur = () => {
          const w = wadah.clientWidth, h = wadah.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h, false); labelRenderer.setSize(w, h);
          kamera.aspect = w / Math.max(1, h); kamera.updateProjectionMatrix();
        };
        const ro = new ResizeObserver(atur); ro.observe(wadah); atur();

        const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
        let turunDi: { x: number; y: number } | null = null;
        let ketukLalu: { t: number; x: number; y: number } | null = null;
        const turun = (e: PointerEvent) => { turunDi = { x: e.clientX, y: e.clientY }; };
        // Penggaris 3D: titik dicari di layar (magnet dalam piksel, ikut zoom), pratinjau = titik yang dipasang saat klik.
        const vP = new THREE.Vector3();
        const cariUkur = (cx: number, cy: number) => {
          const alat = klikUkurRef.current; if (!alat) return null;
          const r = renderer.domElement.getBoundingClientRect();
          ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(ptr, kamera);
          const p = kenaPermukaan(ray, [...grupBenda.children, ...grupRuang.children])?.point;
          if (!p) return null;
          const kursor: [number, number] = [cx - r.left, cy - r.top];
          return alat.cari([p.x, p.y, p.z], kursor, t => {
            vP.set(...t);
            const jarak = vP.distanceTo(kamera.position);
            vP.project(kamera);
            if (vP.z > 1 || vP.z < -1) return null;
            return { px: [((vP.x + 1) / 2) * r.width, ((1 - vP.y) / 2) * r.height], jarak };
          });
        };
        let adaPratinjau = false, framePratinjau = 0, kursorUkur: { x: number; y: number } | null = null;
        const pratinjauUkur = () => {
          framePratinjau = 0;
          const m = mesin.current; if (!m) return;
          const alat = klikUkurRef.current, h = alat && kursorUkur ? cariUkur(kursorUkur.x, kursorUkur.y) : null;
          if (!h && !adaPratinjau) return;
          gambarPratinjauUkur(m, alat?.awal ?? null, h?.t ?? null, !!h?.magnet);
          adaPratinjau = !!h;
        };
        const gerakUkur = (e: PointerEvent) => {
          kursorUkur = klikUkurRef.current && !e.buttons ? { x: e.clientX, y: e.clientY } : null;
          if ((kursorUkur || adaPratinjau) && !framePratinjau) framePratinjau = requestAnimationFrame(pratinjauUkur);
        };
        const keluarUkur = () => { kursorUkur = null; if (adaPratinjau && !framePratinjau) framePratinjau = requestAnimationFrame(pratinjauUkur); };
        const naik = (e: PointerEvent) => {
          const diam = !!turunDi && Math.hypot(e.clientX - turunDi.x, e.clientY - turunDi.y) <= 5;
          turunDi = null;
          if (!diam || (!klikUkurRef.current && (gizmo as unknown as { dragging: boolean }).dragging)) return;
          if (klikUkurRef.current) {
            const h = cariUkur(e.clientX, e.clientY);
            if (h) klikUkurRef.current.klik(h.t);
            kursorUkur = { x: e.clientX, y: e.clientY };
            if (!framePratinjau) framePratinjau = requestAnimationFrame(() => requestAnimationFrame(pratinjauUkur));
            return;
          }
          const r = renderer.domElement.getBoundingClientRect();
          ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(ptr, kamera);
          const kena = kenaPermukaan(ray, grupBenda.children);
          let o: T.Object3D | null = kena?.object ?? null;
          while (o && !o.userData.id) o = o.parent;
          const idKena = (o?.userData.id as string | undefined) ?? null;
          if (e.shiftKey || e.ctrlKey || e.metaKey || modeBanyakRef.current) {
            if (idKena) {
              const r = togglePilih(pilihRef.current, pilihLainRef.current, idKena);
              if (r.pilih !== pilihRef.current) dariToggle.current = true;
              setPilih(r.pilih); setPilihLain(r.lain);
            }
          } else {
            setPilih(idKena);
            if (idKena) bukaAtur.current();
          }
          const kini = performance.now();
          const ganda = !!ketukLalu && kini - ketukLalu.t < 350 && Math.hypot(e.clientX - ketukLalu.x, e.clientY - ketukLalu.y) < 30;
          ketukLalu = ganda ? null : { t: kini, x: e.clientX, y: e.clientY };
          const titik = ganda ? (kena ?? kenaPermukaan(ray, grupRuang.children))?.point : null;
          if (titik && mesin.current) {
            const target = titik.clone(); target.y = Math.min(2.2, Math.max(0.3, target.y));
            const jauh = kamera.position.clone().sub(orbit.target);
            jauh.setLength(Math.max(1.6, jauh.length() * 0.6));
            terbangKe(mesin.current, target.clone().add(jauh), target);
          }
        };
        renderer.domElement.addEventListener('pointerdown', turun);
        renderer.domElement.addEventListener('pointerup', naik);
        renderer.domElement.addEventListener('pointermove', gerakUkur);
        renderer.domElement.addEventListener('pointerleave', keluarUkur);

        let jalan = true;
        const vT = new THREE.Vector3(), vS = new THREE.Vector3(), sf = new THREE.Spherical();
        let tumpukTerakhir = 0;
        const jagaBayangan = buatPenjagaBayangan(renderer, scene);
        const putar = () => {
          if (!jalan) return;
          if (!wadah.clientWidth) { requestAnimationFrame(putar); return; }
          const tb = mesin.current?.terbang;
          if (tb) {
            const k = Math.min(1, (performance.now() - tb.mulai) / tb.durasi);
            const e = 1 - (1 - k) ** 3;
            const dTheta = Math.atan2(Math.sin(tb.s1.theta - tb.s0.theta), Math.cos(tb.s1.theta - tb.s0.theta));
            vT.lerpVectors(tb.t0, tb.t1, e);
            sf.set(tb.s0.radius + (tb.s1.radius - tb.s0.radius) * e, tb.s0.phi + (tb.s1.phi - tb.s0.phi) * e, tb.s0.theta + dTheta * e);
            orbit.target.copy(vT);
            kamera.position.copy(vT).add(vS.setFromSpherical(sf));
            if (k >= 1 && mesin.current) mesin.current.terbang = null;
          } else {
            const bt = batasDunia(ruangRef.current);
            const ls = Math.max(3, Math.max(bt.x, bt.z) * 0.5);
            vT.set(Math.min(bt.x + ls, Math.max(-ls, orbit.target.x)), Math.min(bt.t + ls, Math.max(-0.5, orbit.target.y)), Math.min(bt.z + ls, Math.max(-ls, orbit.target.z)));
            if (!vT.equals(orbit.target)) { vS.subVectors(vT, orbit.target); orbit.target.add(vS); kamera.position.add(vS); }
          }
          if (orbit.maxPolarAngle > Math.PI / 2 && kamera.position.y < 0.15) kamera.position.y = 0.15;
          orbit.update(); jagaBayangan(); renderer.render(scene, kamera); labelRenderer.render(scene, kamera);
          const kini = performance.now();
          if (kini - tumpukTerakhir > 150) { tumpukTerakhir = kini; if (mesin.current) hindariTumpuk(labelRenderer.domElement, mesin.current); }
          requestAnimationFrame(putar);
        };
        putar();
        setSiap(true);
        bersihkan = () => {
          jalan = false; ro.disconnect(); cancelAnimationFrame(framePratinjau);
          try { gizmo.detach(); (gizmo as unknown as { disconnect?: () => void }).disconnect?.(); } catch {  }
          try { orbit.dispose(); } catch {  }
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
          gambarLayar.current.forEach(t => t.dispose()); gambarLayar.current.clear();
          if (scene.environment instanceof THREE.Texture) scene.environment.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove(); labelRenderer.domElement.remove();
        };
      } catch (e) {
        setGalat('Perangkat/peramban ini tidak mendukung WebGL untuk tampilan 3D. ' + ((e as Error).message ?? ''));
      }
    })();
    return () => { hidup = false; bersihkan(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = mesin.current; if (!m || !siap) return;
    const { MOUSE, TOUCH } = m.THREE;
    const kanvas = m.renderer.domElement;
    let spasi = false, diAtas = false;
    const pasang = () => {
      const geser = modeSeret === 'geser' || spasi;
      m.orbit.mouseButtons = { LEFT: geser ? MOUSE.PAN : MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: geser ? MOUSE.ROTATE : MOUSE.PAN };
      m.orbit.touches = { ONE: modeSeret === 'geser' ? TOUCH.PAN : TOUCH.ROTATE, TWO: modeSeret === 'geser' ? TOUCH.DOLLY_ROTATE : TOUCH.DOLLY_PAN };
      kanvas.style.cursor = spasi ? 'grab' : '';
    };
    pasang();
    const mengetik = (e: KeyboardEvent) => e.target instanceof Element && !!e.target.closest('input, textarea, select, [contenteditable="true"], [role=dialog]');
    const turun = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !diAtas || mengetik(e)) return;
      e.preventDefault();
      if (!spasi) { spasi = true; pasang(); }
    };
    const naik = (e: KeyboardEvent) => { if (e.code === 'Space' && spasi) { spasi = false; pasang(); } };
    const masuk = () => { diAtas = true; };
    const keluar = () => { diAtas = false; };
    window.addEventListener('keydown', turun);
    window.addEventListener('keyup', naik);
    kanvas.addEventListener('pointerenter', masuk);
    kanvas.addEventListener('pointerleave', keluar);
    return () => {
      window.removeEventListener('keydown', turun);
      window.removeEventListener('keyup', naik);
      kanvas.removeEventListener('pointerenter', masuk);
      kanvas.removeEventListener('pointerleave', keluar);
      kanvas.style.cursor = '';
    };
  }, [modeSeret, siap, mesin]);

}
