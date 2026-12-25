import { type DokChecklist, bacaDraf } from '@/lib/checklist/barang';
import { adapterTim } from '../bersama/berkas/tipe';

export const KUNCI = 'tools-team-checklist-barang-v1';

export const hariIni = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

export function muatDraf(): DokChecklist | null {
  try { return bacaDraf(JSON.parse(localStorage.getItem(KUNCI) ?? 'null')); } catch { return null; }
}

export type Saring = 'semua' | 'belum' | 'ok' | 'tidak' | 'kurang';

export const adapterCek = adapterTim('cekbarang', 'checklist barang', x => {
  const d = x as DokChecklist;
  return [d.project, d.nomor, `${d.items.length} barang`].filter(Boolean).join(' · ');
});
