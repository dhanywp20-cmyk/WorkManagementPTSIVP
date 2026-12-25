import type * as T from 'three';
import { togglePilih } from '../inti';
import type { KeadaanDesain } from '../useKeadaanDesain';
import type { Gizmo } from './gizmo-seret';
import { terbangKe } from './kamera';
import { kenaPermukaan } from './kena';
import type { Panggung } from './panggung';
import { gambarPratinjauUkur } from './presisi';

type KeadaanPenunjuk = Pick<KeadaanDesain, 'bukaAtur' | 'dariToggle' | 'klikUkurRef' | 'mesin' | 'modeBanyakRef' | 'pilihLainRef'
  | 'pilihRef' | 'setPilih' | 'setPilihLain'>;

function pembidik(THREE: typeof T, { renderer, kamera }: Panggung) {
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  return (cx: number, cy: number) => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, kamera);
    return { ray, r };
  };
}

type Bidik = ReturnType<typeof pembidik>;

function pengukur(THREE: typeof T, panggung: Panggung, { klikUkurRef, mesin }: KeadaanPenunjuk, bidik: Bidik) {
  const { kamera, grupBenda, grupRuang } = panggung;
  const vP = new THREE.Vector3();
  const cariUkur = (cx: number, cy: number) => {
    const alat = klikUkurRef.current; if (!alat) return null;
    const { ray, r } = bidik(cx, cy);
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
  const klik = (e: PointerEvent) => {
    const h = cariUkur(e.clientX, e.clientY);
    if (h) klikUkurRef.current?.klik(h.t);
    kursorUkur = { x: e.clientX, y: e.clientY };
    if (!framePratinjau) framePratinjau = requestAnimationFrame(() => requestAnimationFrame(pratinjauUkur));
  };
  return { gerakUkur, keluarUkur, klik, batal: () => cancelAnimationFrame(framePratinjau) };
}

export function pasangPenunjuk(THREE: typeof T, panggung: Panggung, gizmo: Gizmo, keadaan: KeadaanPenunjuk) {
  const { renderer, kamera, orbit, grupBenda, grupRuang } = panggung;
  const { bukaAtur, dariToggle, klikUkurRef, mesin, modeBanyakRef, pilihLainRef, pilihRef, setPilih, setPilihLain } = keadaan;
  const bidik = pembidik(THREE, panggung);
  const ukur = pengukur(THREE, panggung, keadaan, bidik);

  const pilihBenda = (e: PointerEvent, idKena: string | null) => {
    if (!(e.shiftKey || e.ctrlKey || e.metaKey || modeBanyakRef.current)) {
      setPilih(idKena);
      if (idKena) bukaAtur.current();
      return;
    }
    if (!idKena) return;
    const r = togglePilih(pilihRef.current, pilihLainRef.current, idKena);
    if (r.pilih !== pilihRef.current) dariToggle.current = true;
    setPilih(r.pilih); setPilihLain(r.lain);
  };

  const dekati = (titik: T.Vector3) => {
    if (!mesin.current) return;
    const target = titik.clone(); target.y = Math.min(2.2, Math.max(0.3, target.y));
    const jauh = kamera.position.clone().sub(orbit.target);
    jauh.setLength(Math.max(1.6, jauh.length() * 0.6));
    terbangKe(mesin.current, target.clone().add(jauh), target);
  };

  let turunDi: { x: number; y: number } | null = null;
  let ketukLalu: { t: number; x: number; y: number } | null = null;
  const turun = (e: PointerEvent) => { turunDi = { x: e.clientX, y: e.clientY }; };
  const naik = (e: PointerEvent) => {
    const diam = !!turunDi && Math.hypot(e.clientX - turunDi.x, e.clientY - turunDi.y) <= 5;
    turunDi = null;
    if (!diam || (!klikUkurRef.current && (gizmo as unknown as { dragging: boolean }).dragging)) return;
    if (klikUkurRef.current) { ukur.klik(e); return; }
    const { ray } = bidik(e.clientX, e.clientY);
    const kena = kenaPermukaan(ray, grupBenda.children);
    let o: T.Object3D | null = kena?.object ?? null;
    while (o && !o.userData.id) o = o.parent;
    const idKena = (o?.userData.id as string | undefined) ?? null;
    pilihBenda(e, idKena);
    const kini = performance.now();
    const ganda = !!ketukLalu && kini - ketukLalu.t < 350 && Math.hypot(e.clientX - ketukLalu.x, e.clientY - ketukLalu.y) < 30;
    ketukLalu = ganda ? null : { t: kini, x: e.clientX, y: e.clientY };
    const titik = ganda ? (kena ?? kenaPermukaan(ray, grupRuang.children))?.point : null;
    if (titik) dekati(titik);
  };
  renderer.domElement.addEventListener('pointerdown', turun);
  renderer.domElement.addEventListener('pointerup', naik);
  renderer.domElement.addEventListener('pointermove', ukur.gerakUkur);
  renderer.domElement.addEventListener('pointerleave', ukur.keluarUkur);
  return ukur.batal;
}
