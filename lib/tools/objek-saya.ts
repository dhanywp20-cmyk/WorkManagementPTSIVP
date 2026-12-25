import { bersihkanIsiRak } from '@/lib/av/perangkat/rak';
import { bacaKoefRasio, bacaPoligonShift } from '@/lib/pustaka/inti';

export const FORMAT_OBJEK_SAYA = 'pts-objek-saya';
export const MAKS_OBJEK_PER_AKUN = 150;
export const MAKS_MODEL_PER_AKUN = 5;
export const MAKS_BYTE_MODEL = 2_000_000;
export const MAKS_TOTAL_MODEL = 100_000_000;
export const MAKS_BYTE_ATUR = 60_000;
export const MAKS_IMPOR_SEKALI = 50;

export const JENIS_OBJEK = ['videowall', 'led', 'layar', 'ifp', 'tv', 'meja', 'kursi', 'speaker', 'speaker-plafon', 'mic', 'touchpanel',
  'kamera', 'proyektor', 'rak', 'lift', 'model', 'tribun', 'panggung', 'bidang', 'lampu', 'objek', 'perangkat', 'teks', 'orang'] as const;
export type JenisObjek = (typeof JENIS_OBJEK)[number];

type Tipe = 'angka' | 'bool' | 'teks' | 'warna' | 'angka3';
const BIDANG: Record<string, Tipe> = {
  nama: 'teks', w: 'angka', h: 'angka', d: 'angka', elev: 'angka', diag: 'angka', rasio: 'teks', pitch: 'angka', cabW: 'angka', cabH: 'angka',
  vw: 'teks', kol: 'angka', bar: 'angka', warna: 'warna', jangkauan: 'angka', sebaran: 'angka', sebaranV: 'angka', tipeSpeaker: 'teks',
  modul: 'angka', sudutModul: 'angka', tiltLA: 'angka', gantung: 'bool', tampilJangkauan: 'bool', trMin: 'angka', trMax: 'angka',
  baris: 'angka', kursiBaris: 'angka', tinggiAnak: 'angka', bentukBidang: 'teks', jariBidang: 'angka', busur: 'angka', atasBola: 'angka', offsetLensa: 'angka',
  geserLensaH: 'angka', warnaSinar: 'warna', lumen: 'angka', pasang: 'teks', rakU: 'angka', mic: 'teks', bentukMeja: 'teks', finish: 'teks',
  tipeKursi: 'teks', tipeKamera: 'teks', naik: 'bool', pasangProyektor: 'teks', throwRatio: 'angka', tilt: 'angka', konten: 'teks',
  sembunyiUkur: 'bool', sembunyiLabel: 'bool', monitorMeja: 'angka', tipeRak: 'teks', tipeLampu: 'teks', sudutLampu: 'angka', dimmer: 'angka',
  kelvin: 'angka', gantungLampu: 'angka', putarModel: 'angka', ukuranFile: 'angka3', satuanModel: 'teks', bentukObjek: 'teks',
  tipePerangkat: 'teks', pakaiDongle: 'bool', teks: 'teks', tinggiHuruf: 'angka', hadapTeks: 'teks', latarTeks: 'warna',
  gridKolom: 'angka', warnaGrid: 'warna', maskBidang: 'bool', tanpaTiang: 'bool', rasioProyektor: 'teks', resolusiProyektor: 'teks', satuanLED: 'teks', unitLED: 'teks', pxUnitX: 'angka', pxUnitY: 'angka',
  lensaGeserX: 'angka', lensaTinggi: 'angka', lensaMaju: 'angka', ventBuang: 'teks', ventMasuk: 'teks', sumberBadan: 'teks',
  koreksiJarak: 'angka', koreksiJarakTele: 'angka', offsetTetap: 'angka', kontrasAsli: 'angka', shiftAtasMaks: 'angka', shiftBawahMaks: 'angka', shiftHMaks: 'angka', gainLayar: 'angka', permukaanLayar: 'teks', sumberLensa: 'teks',
};
const POLA_PILIHAN = /^[a-z0-9:.\- ]{1,40}$/i;
const POLA_MODEL = /^data:model\/gltf-binary;base64,[A-Za-z0-9+/=]+$/;

export function bersihkanAturObjek(x: unknown): Record<string, unknown> {
  const a = (x && typeof x === 'object' && !Array.isArray(x) ? x : {}) as Record<string, unknown>;
  const hasil: Record<string, unknown> = {};
  for (const [k, tipe] of Object.entries(BIDANG)) {
    const v = a[k];
    if (tipe === 'angka' && typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 100_000) hasil[k] = v;
    else if (tipe === 'bool' && typeof v === 'boolean') hasil[k] = v;
    else if (tipe === 'warna' && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) hasil[k] = v.toLowerCase();
    else if (tipe === 'angka3' && Array.isArray(v) && v.length === 3 && v.every(n => typeof n === 'number' && Number.isFinite(n))) hasil[k] = v;
    else if (tipe === 'teks' && typeof v === 'string') {
      if (k === 'nama') { if (v.trim()) hasil[k] = v.trim().slice(0, 80); } else if (k === 'teks') hasil[k] = v.slice(0, 300);
      else if (k === 'sumberBadan') hasil[k] = v.slice(0, 80);
      else if (POLA_PILIHAN.test(v)) hasil[k] = v;
    }
  }
  if (hasil.konten === 'gambar') delete hasil.konten;
  const isiRak = bersihkanIsiRak(a.isiRak);
  if (isiRak) hasil.isiRak = isiRak;
  const poligon = bacaPoligonShift(a.poligonShift);
  if (poligon) hasil.poligonShift = poligon;
  const koef = bacaKoefRasio(a.koefRasio);
  if (koef) hasil.koefRasio = koef;
  const panel = a.panel as Record<string, unknown> | undefined;
  if (panel && typeof panel === 'object' && !Array.isArray(panel)) {
    const p: Record<string, number> = {};
    for (const [k, v] of Object.entries(panel)) if (/^[a-z]{1,12}$/i.test(k) && typeof v === 'number' && Number.isFinite(v)) p[k] = v;
    if (Object.keys(p).length) hasil.panel = p;
  }
  if (Array.isArray(a.kontur)) {
    const n01 = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= -0.01 && v <= 1.01;
    const kontur = a.kontur.slice(0, 64).flatMap(b => {
      const o = b as { l?: unknown; h?: unknown };
      if (!Array.isArray(o?.l) || o.l.length > 8000 || !o.l.every(n01)) return [];
      const h = Array.isArray(o.h) ? o.h.filter(x => Array.isArray(x) && x.length <= 8000 && x.every(n01)).slice(0, 64) as number[][] : [];
      return [{ l: o.l as number[], h }];
    });
    if (kontur.length) hasil.kontur = kontur;
  }
  if (Array.isArray(a.kabelCustom)) {
    const kabel = a.kabelCustom.slice(0, 20).flatMap(k => {
      const o = k as { golongan?: unknown; jumlah?: unknown };
      return typeof o?.golongan === 'string' && POLA_PILIHAN.test(o.golongan) && typeof o.jumlah === 'number' && o.jumlah >= 0 && o.jumlah <= 50
        ? [{ golongan: o.golongan, jumlah: Math.round(o.jumlah) }] : [];
    });
    if (kabel.length) hasil.kabelCustom = kabel;
  }
  return hasil;
}

export interface IsiObjekSaya { nama: string; ket: string; jenis: JenisObjek; atur: Record<string, unknown>; model?: string }

export function periksaObjekSaya(x: unknown): { ok: true; data: IsiObjekSaya } | { ok: false; alasan: string } {
  const d = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const nama = typeof d.nama === 'string' ? d.nama.trim().slice(0, 80) : '';
  if (!nama) return { ok: false, alasan: 'Nama objek wajib diisi.' };
  const jenis = d.jenis as JenisObjek;
  if (!JENIS_OBJEK.includes(jenis)) return { ok: false, alasan: `Jenis objek "${String(d.jenis)}" tidak dikenal.` };
  const atur = bersihkanAturObjek(d.atur);
  if (!(typeof atur.w === 'number' && typeof atur.h === 'number' && typeof atur.d === 'number')) return { ok: false, alasan: `Ukuran objek "${nama}" tidak sah.` };
  if (JSON.stringify(atur).length > MAKS_BYTE_ATUR) return { ok: false, alasan: `Data objek "${nama}" terlalu besar.` };
  const data: IsiObjekSaya = { nama, ket: typeof d.ket === 'string' ? d.ket.trim().slice(0, 120) : '', jenis, atur };
  if (d.model !== undefined && d.model !== null) {
    if (jenis !== 'model') return { ok: false, alasan: 'Berkas model hanya untuk objek model 3D.' };
    if (typeof d.model !== 'string' || !POLA_MODEL.test(d.model)) return { ok: false, alasan: `Model 3D "${nama}" tidak sah.` };
    if (d.model.length > MAKS_BYTE_MODEL) return { ok: false, alasan: `Model 3D "${nama}" terlalu besar untuk Objek saya (maks ±1,5 MB) - simpan lewat .glb laptop.` };
    data.model = d.model;
  }
  if (jenis === 'model' && !data.model) return { ok: false, alasan: `Model 3D "${nama}" tidak membawa berkas modelnya.` };
  return { ok: true, data };
}

export interface BerkasObjekSaya { format: typeof FORMAT_OBJEK_SAYA; versi: 1; diekspor: string; oleh?: string; objek: IsiObjekSaya[] }

export function berkasObjekSaya(objek: IsiObjekSaya[], oleh?: string): BerkasObjekSaya {
  return { format: FORMAT_OBJEK_SAYA, versi: 1, diekspor: new Date().toISOString(), ...(oleh ? { oleh } : {}), objek };
}

export function bacaBerkasObjekSaya(json: unknown): { ok: true; objek: IsiObjekSaya[]; ditolak: string[] } | { ok: false; alasan: string } {
  const b = json as Partial<BerkasObjekSaya> | null;
  if (!b || typeof b !== 'object' || b.format !== FORMAT_OBJEK_SAYA || !Array.isArray(b.objek)) {
    return { ok: false, alasan: 'Berkas ini bukan ekspor Objek saya dari AV Solution Tools.' };
  }
  if (b.objek.length > MAKS_IMPOR_SEKALI) return { ok: false, alasan: `Maksimal ${MAKS_IMPOR_SEKALI} objek per impor.` };
  const objek: IsiObjekSaya[] = [], ditolak: string[] = [];
  for (const o of b.objek) { const c = periksaObjekSaya(o); if (c.ok) objek.push(c.data); else ditolak.push(c.alasan); }
  return { ok: true, objek, ditolak };
}
