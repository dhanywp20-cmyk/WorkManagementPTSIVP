'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { MAKS_PENANDA, type DokChecklist, type Penanda } from '@/lib/checklist/barang';
import { Kartu, kelasInput, Catatan } from '../bersama/Ui';
import { Isian, kelasTombol } from './Isian';
import { PadTtd } from '../cekbarang/PadTtd';

interface KartuTandaTanganProps {
  d: DokChecklist;
  ubahDok: (p: Partial<DokChecklist>) => void;
  ubahPenanda: (i: number, p: Partial<Penanda>) => void;
  setD: Dispatch<SetStateAction<DokChecklist>>;
}

export function KartuTandaTangan({ d, ubahDok, ubahPenanda, setD }: KartuTandaTanganProps) {
  return (
    <Kartu judul="Catatan & tanda tangan">
      <Isian label="Catatan (opsional)">
        <textarea value={d.catatan} onChange={e => ubahDok({ catatan: e.target.value })} rows={2} className={`${kelasInput} resize-y`}
          placeholder="Mis. barang diterima dalam kondisi baik, kekurangan menyusul…" />
      </Isian>
      <div className="mt-4 flex items-center gap-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Penanda tangan</span>
        <Catatan>Tanda tangan bisa langsung digores di kotak (mouse / jari). Biarkan kosong bila ditandatangani basah setelah PDF dicetak - garis tanda tangan tetap ada di PDF.</Catatan>
      </div>
      <div className={`mt-2 grid grid-cols-1 sm:grid-cols-2 ${d.penanda.length >= 3 ? 'lg:grid-cols-3' : ''} ${d.penanda.length === 4 ? 'xl:grid-cols-4' : ''} gap-3`}>
        {d.penanda.map((p, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <input value={p.label} onChange={e => ubahPenanda(i, { label: e.target.value })} aria-label="Peran penanda tangan"
                className="flex-1 min-w-0 bg-transparent text-[13px] font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-200 rounded-sm px-1" />
              {d.penanda.length > 1 && (
                <button type="button" onClick={() => setD(x => ({ ...x, penanda: x.penanda.filter((_, j) => j !== i) }))}
                  aria-label={`Hapus kolom ${p.label}`} title="Hapus kolom tanda tangan" className="w-8 h-8 grid place-items-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
            <PadTtd nilai={p.ttd} label={p.label} onUbah={v => ubahPenanda(i, { ttd: v })} />
            <input value={p.nama} onChange={e => ubahPenanda(i, { nama: e.target.value })} placeholder="Nama jelas" aria-label={`Nama ${p.label}`} className={kelasInput} />
          </div>
        ))}
      </div>
      {d.penanda.length < MAKS_PENANDA && (
        <button type="button" onClick={() => setD(x => ({ ...x, penanda: [...x.penanda, { label: 'Mengetahui', nama: '', ttd: '' }] }))} className={`${kelasTombol} mt-3`}>
          <Plus size={15} /> Tambah kolom tanda tangan
        </button>
      )}
    </Kartu>
  );
}
