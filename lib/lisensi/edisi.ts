export type Edisi = 'lite' | 'professional' | 'enterprise';

export const DAFTAR_EDISI: Edisi[] = ['lite', 'professional', 'enterprise'];

export const NAMA_EDISI: Record<Edisi, string> = { lite: 'Lite', professional: 'Professional', enterprise: 'Enterprise' };

export const FITUR_INTEGRASI = 'integrasi';

export interface Modul { kunci: string; nama: string; edisi: Edisi; jalur: string[] }

export const MODUL: Modul[] = [
  { kunci: 'ticket-troubleshooting', nama: 'Ticket Troubleshooting', edisi: 'lite', jalur: ['/ticketing', '/api/tiket'] },
  { kunci: 'reminder-schedule', nama: 'Request Schedule', edisi: 'lite', jalur: ['/reminder-schedule'] },
  { kunci: 'daily-report', nama: 'Daily Report', edisi: 'lite', jalur: ['/daily-report'] },
  { kunci: 'unit-movement', nama: 'Unit Movement Log', edisi: 'lite', jalur: ['/unit-movement'] },
  {
    kunci: 'project-progress', nama: 'Project Progress', edisi: 'professional',
    jalur: ['/project-progress', '/api/project-progress', '/checklist', '/api/checklist'],
  },
  { kunci: 'summary-project', nama: 'Summary Project', edisi: 'professional', jalur: ['/summary-project'] },
  {
    kunci: 'request-design-project', nama: 'Request Design Project', edisi: 'professional',
    jalur: ['/form-require-project', '/api/form-require-project'],
  },
  { kunci: 'form-bast', nama: 'Form Review Demo & BAST', edisi: 'professional', jalur: ['/form-review'] },
  { kunci: 'tech-note', nama: 'Tech Note R&D', edisi: 'professional', jalur: ['/tech-note'] },
  { kunci: 'kpi-team', nama: 'KPI Team', edisi: 'professional', jalur: ['/kpi-team'] },
  { kunci: 'tools-team', nama: 'AV Solution Tools', edisi: 'enterprise', jalur: ['/tools-team', '/api/tools-team'] },
  {
    kunci: 'learning-center', nama: 'Learning Center', edisi: 'enterprise',
    jalur: ['/learning-center', '/api/learning-center', '/kelas', '/api/kelas', '/api/admin/kelas-eksternal'],
  },
  { kunci: 'incentive-pts', nama: 'Incentive', edisi: 'enterprise', jalur: ['/incentive-pts', '/api/incentive'] },
  {
    kunci: FITUR_INTEGRASI, nama: 'Integrasi WhatsApp, Telegram, AI & Android', edisi: 'enterprise',
    jalur: [
      '/api/ai', '/api/asisten', '/api/integrasi', '/api/android', '/api/project-progress/ai-checklist',
      '/api/notifikasi/whatsapp', '/api/notifikasi/telegram',
    ],
  },
];

export const MENU_PEMILIK: { kunci: string; nama: string; jalur: string[] }[] = [
  { kunci: 'picket-showroom', nama: 'Piket Showroom', jalur: ['/picket-showroom'] },
  { kunci: 'database-pts', nama: 'Database PTS', jalur: [] },
];

export const KUNCI_PEMILIK = MENU_PEMILIK.map(m => m.kunci);

const URUTAN: Record<Edisi, number> = { lite: 0, professional: 1, enterprise: 2 };

export const termasukEdisi = (modul: Edisi, edisi: Edisi) => URUTAN[modul] <= URUTAN[edisi];

export function rapikanEdisi(x: unknown): Edisi | null {
  if (x === 'pro') return 'enterprise';
  return DAFTAR_EDISI.includes(x as Edisi) ? x as Edisi : null;
}

export const modulBawaanEdisi = (edisi: Edisi) => MODUL.filter(m => termasukEdisi(m.edisi, edisi)).map(m => m.kunci);

export function modulAktif(edisi: Edisi, pilihan: string[] | null = null, paket: string[] | null = null): Set<string> {
  const dasar = pilihan ? MODUL.filter(m => pilihan.includes(m.kunci)).map(m => m.kunci) : modulBawaanEdisi(edisi);
  return new Set(paket ? dasar.filter(k => paket.includes(k)) : dasar);
}

const cocokJalur = (path: string, awal: string) => path === awal || path.startsWith(`${awal}/`);

export function modulJalur(path: string): { kunci: string } | null {
  let terpilih: { kunci: string } | null = null, panjang = -1;
  for (const m of [...MODUL, ...MENU_PEMILIK]) {
    for (const j of m.jalur) {
      if (cocokJalur(path, j) && j.length > panjang) { terpilih = m; panjang = j.length; }
    }
  }
  return terpilih;
}
