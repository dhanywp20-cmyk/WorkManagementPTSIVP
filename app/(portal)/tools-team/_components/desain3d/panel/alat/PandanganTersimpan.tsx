'use client';
import { useState } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import {
  hapusPandangan, idBaru, MAKS_NAMA_PANDANGAN, MAKS_PANDANGAN, namaPandanganBaru, type Pandangan, pandanganSah, perbaruiPandangan, tambahPandangan,
} from '../../inti';
import { tombolSudut } from '../gaya';
import type { AlatDesain } from './daftar-alat';

const ikon = 'grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50';

export function PandanganTersimpan({ a, tutup }: { a: AlatDesain; tutup: () => void }) {
  const { ruang, setRuang, setMode2D } = a.K;
  const { ambilPandangan, kePandangan } = a.kamera;
  const daftar = pandanganSah(ruang.pandangan);
  const [nama, setNama] = useState('');
  const ubah = (f: (d: Pandangan[]) => Pandangan[]) => setRuang(r => ({ ...r, pandangan: f(pandanganSah(r.pandangan)) }));
  const simpan = () => {
    const v = ambilPandangan();
    if (!v) return;
    ubah(d => tambahPandangan(d, { id: idBaru(), nama, ...v }));
    setNama('');
  };
  return (
    <>
      <p className="mt-2 mb-1.5 flex text-[11px] font-bold uppercase tracking-wider text-slate-600" title="Simpan sudut kamera dengan nama, seperti Scenes di SketchUp. Ikut tersimpan bersama desain.">
        Pandangan tersimpan <span className="ml-auto tabular-nums font-semibold">{daftar.length}/{MAKS_PANDANGAN}</span>
      </p>
      {daftar.length > 0 && (
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {daftar.map(p => (
            <li key={p.id} className="flex items-center gap-1">
              <button type="button" onClick={() => { setMode2D(null); kePandangan(p); tutup(); }} title={`Pindah ke "${p.nama}"`}
                className={`${tombolSudut(false)} min-w-0 flex-1 truncate text-left`}>{p.nama}</button>
              <button type="button" title="Perbarui ke sudut kamera sekarang" aria-label={`Perbarui ${p.nama}`} className={ikon}
                onClick={() => { const v = ambilPandangan(); if (v) ubah(d => perbaruiPandangan(d, p.id, v.pos, v.target)); }}><RefreshCw size={13} /></button>
              <button type="button" title="Hapus (Ctrl+Z untuk batal)" aria-label={`Hapus ${p.nama}`} onClick={() => ubah(d => hapusPandangan(d, p.id))}
                className={`${ikon} hover:text-rose-600`}><X size={13} /></button>
            </li>
          ))}
        </ul>
      )}
      {daftar.length < MAKS_PANDANGAN && (
        <form onSubmit={e => { e.preventDefault(); simpan(); }} className="mt-1 flex gap-1">
          <input value={nama} onChange={e => setNama(e.target.value.slice(0, MAKS_NAMA_PANDANGAN))} placeholder={namaPandanganBaru(daftar)} aria-label="Nama pandangan baru"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-base sm:text-[12px]" />
          <button type="submit" title="Simpan sudut kamera sekarang" className={`${tombolSudut(false)} inline-flex shrink-0 items-center gap-1`}><Plus size={13} /> Simpan</button>
        </form>
      )}
    </>
  );
}
