export const KUNCI_NAMA_MENU = 'nama_menu';
export const BATAS_JUDUL_MENU = 40;
export const BATAS_DESKRIPSI_MENU = 140;

export interface GantiMenu { judul?: string; deskripsi?: string }
export type NamaMenu = Record<string, GantiMenu>;

export const NAMA_BAWAAN_MENU: Record<string, string[]> = {
  'learning-center': ['Learning Center'],
  'tech-note': ['Tech Note R&D', 'Tech Note'],
  'summary-project': ['Summary Project'],
  'tools-team': ['AV Solution Tools'],
  'reminder-schedule': ['Request Schedule'],
  'request-design-project': ['Request Design Project', 'Submit Require'],
  'form-bast': ['Form Review Demo & BAST', 'Platform Review'],
  'ticket-troubleshooting': ['Ticket Troubleshooting', 'Ticket Management'],
  'picket-showroom': ['Piket Showroom'],
  'daily-report': ['Daily Report'],
  'database-pts': ['Database PTS'],
  'unit-movement': ['Unit Movement Log', 'Unit Movement'],
  'incentive-pts': ['Incentive PTS'],
  'project-progress': ['Project Progress'],
  'kpi-team': ['KPI Team'],
};

const POLA_KUNCI = /^[a-z0-9-]{2,40}$/;
const rapikanTeks = (v: unknown, batas: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, batas) : '');

export function rapikanNamaMenu(v: unknown): NamaMenu {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const hasil: NamaMenu = {};
  for (const [kunci, isi] of Object.entries(v as Record<string, unknown>)) {
    if (!POLA_KUNCI.test(kunci) || !isi || typeof isi !== 'object') continue;
    const judul = rapikanTeks((isi as GantiMenu).judul, BATAS_JUDUL_MENU);
    const deskripsi = rapikanTeks((isi as GantiMenu).deskripsi, BATAS_DESKRIPSI_MENU);
    if (judul || deskripsi) hasil[kunci] = { ...(judul ? { judul } : {}), ...(deskripsi ? { deskripsi } : {}) };
  }
  return hasil;
}

export const kunciDariJudul = (judul: string) => Object.keys(NAMA_BAWAAN_MENU).find(k => NAMA_BAWAAN_MENU[k].includes(judul.trim())) ?? null;

export const judulMenu = (nama: NamaMenu, kunci: string, bawaan: string) => nama[kunci]?.judul || bawaan;
export const deskripsiMenu = (nama: NamaMenu, kunci: string, bawaan: string) => nama[kunci]?.deskripsi || bawaan;

interface MenuBernama { key: string; title: string; description: string; items: { name: string }[] }

export function terapkanNamaMenu<T extends MenuBernama>(daftar: T[], nama: NamaMenu): T[] {
  if (!Object.keys(nama).length) return daftar;
  return daftar.map(m => {
    const g = nama[m.key];
    if (!g) return m;
    const title = g.judul || m.title;
    const items = g.judul && m.items.length === 1 ? [{ ...m.items[0], name: title }] : m.items;
    return { ...m, title, description: g.deskripsi || m.description, items };
  });
}

export function gantiTeksMenu(nama: NamaMenu, teks: string): string {
  if (!teks) return teks;
  const pasangan = Object.entries(nama)
    .filter(([k, g]) => g.judul && NAMA_BAWAAN_MENU[k])
    .flatMap(([k, g]) => NAMA_BAWAAN_MENU[k].map(lama => [lama, g.judul as string] as const))
    .sort((a, b) => b[0].length - a[0].length);
  if (!pasangan.length) return teks;
  let hasil = teks;
  const tanda: string[] = [];
  for (const [lama, baru] of pasangan) {
    if (!hasil.includes(lama)) continue;
    hasil = hasil.split(lama).join(`\u0000${tanda.length}\u0000`);
    tanda.push(baru);
  }
  return hasil.replace(/\u0000(\d+)\u0000/g, (_, i) => tanda[Number(i)]);
}
