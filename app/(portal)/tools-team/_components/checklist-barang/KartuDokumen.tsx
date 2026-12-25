'use client';

import type { DokChecklist } from '@/lib/checklist/barang';
import { Kartu, kelasInput } from '../bersama/Ui';
import { Isian } from './Isian';

interface KartuDokumenProps {
  d: DokChecklist;
  ubahDok: (p: Partial<DokChecklist>) => void;
}

export function KartuDokumen({ d, ubahDok }: KartuDokumenProps) {
  return (
    <Kartu judul="Dokumen">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <Isian label="Judul" className="lg:col-span-2"><input value={d.judul} onChange={e => ubahDok({ judul: e.target.value })} placeholder="Checklist Barang" className={kelasInput} /></Isian>
        <Isian label="No. dokumen / PO"><input value={d.nomor} onChange={e => ubahDok({ nomor: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
        <Isian label="Tanggal"><input type="date" value={d.tanggal} onChange={e => ubahDok({ tanggal: e.target.value })} className={kelasInput} /></Isian>
        <Isian label="Project / Customer"><input value={d.project} onChange={e => ubahDok({ project: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
        <Isian label="Lokasi"><input value={d.lokasi} onChange={e => ubahDok({ lokasi: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
      </div>
    </Kartu>
  );
}
