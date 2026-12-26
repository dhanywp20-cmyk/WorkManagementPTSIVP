import { msStempel } from './tenggat';

export const SLA_JAM: Record<string, number> = {
  Critical: 4,
  High: 12,
  Medium: 24,
  Low: 48,
};
export const SLA_JAM_BAWAAN = 24;

export const STATUS_DIPANTAU_SLA = ['Pending', 'Call', 'Onsite', 'In Progress', 'Waiting sparepart', 'Waiting PO from Sales', 'Submit RMA'];

export type TingkatSla = 'aman' | 'hampir' | 'lewat';

export interface HasilSla {
  tingkat: TingkatSla;
  batasJam: number;
  sisaJam: number;
  label: string;
}

const teksJam = (j: number) => (j < 1 ? `${Math.max(1, Math.round(j * 60))} mnt` : j < 48 ? `${Math.floor(j)} jam` : `${Math.floor(j / 24)} hari`);

export function hitungSla(
  t: { status?: string | null; priority?: string | null; created_at?: string | null; activity_logs?: { created_at: string }[] | null },
  kini = Date.now(),
): HasilSla | null {
  if (!t.status || !STATUS_DIPANTAU_SLA.includes(t.status)) return null;
  const batasJam = SLA_JAM[t.priority ?? 'Medium'] ?? SLA_JAM_BAWAAN;
  const waktu = (t.activity_logs ?? []).map(l => msStempel(l.created_at)).filter(Number.isFinite);
  const dasar = waktu.length ? Math.max(...waktu) : msStempel(t.created_at ?? '');
  if (!Number.isFinite(dasar)) return null;
  const sisaJam = batasJam - (kini - dasar) / 3_600_000;
  if (sisaJam <= 0) return { tingkat: 'lewat', batasJam, sisaJam, label: `Lewat SLA ${teksJam(-sisaJam)}` };
  if (sisaJam <= batasJam * 0.25) return { tingkat: 'hampir', batasJam, sisaJam, label: `SLA sisa ${teksJam(sisaJam)}` };
  return { tingkat: 'aman', batasJam, sisaJam, label: `SLA sisa ${teksJam(sisaJam)}` };
}
