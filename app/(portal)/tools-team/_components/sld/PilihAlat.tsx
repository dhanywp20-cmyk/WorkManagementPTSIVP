'use client';

import { Hand, MousePointer2, Spline, MoveUpRight, Type, SquareDashed, Paintbrush, Eraser } from 'lucide-react';
import { type Alat } from './useKeadaanSLD';
import type { SetStateAction, Dispatch } from 'react';
import type { Sheet } from './usePintasanSLD';
import type { KeadaanSLD } from './useKeadaanSLD';

export const ALAT: [Alat, typeof Hand, string, string][] = [
  ['pilih', MousePointer2, 'Pilih', 'Pilih: pilih, pindah & atur objek (Esc)'],
  ['geser', Hand, 'Geser', 'Geser tampilan kanvas (tahan Spasi kapan saja)'],
  ['garis', Spline, 'Kabel', 'Garis kabel: klik perangkat asal, titik belok, lalu perangkat tujuan (G)'],
  ['panah', MoveUpRight, 'Panah', 'Garis & panah keterangan: seret di mana saja, tidak masuk BOQ / Sheet 2. Shift = lurus (L)'],
  ['teks', Type, 'Teks', 'Teks: klik di diagram untuk menaruh teks (T)'],
  ['area', SquareDashed, 'Area', 'Area: seret untuk menggambar kotak Rack, Wall, Ceiling, ruangan (A)'],
  ['format', Paintbrush, 'Format', 'Kuas format: salin ukuran, huruf, warna & posisi label ke objek sejenis (P)'],
  ['hapus', Eraser, 'Hapus', 'Penghapus: klik objek untuk menghapus (E)'],
];

interface PilihAlatProps {
  kanvas: boolean;
  a: KeadaanSLD;
  setSheet: Dispatch<SetStateAction<Sheet>>;
}

export function PilihAlat({ kanvas, a, setSheet }: PilihAlatProps) {
  return (
    <div className="flex rounded-lg bg-slate-100 p-0.5" role="radiogroup" aria-label="Alat gambar">
      {ALAT.map(([k, Ikon, l, t]) => {
        const aktif = kanvas && a.alat === k;
        return (
          <button key={k} type="button" role="radio" aria-checked={aktif} title={t} aria-label={l}
            onClick={() => { setSheet(1); a.setAlat(k !== 'pilih' && a.alat === k ? 'pilih' : k); }}
            className={`inline-flex items-center gap-1.5 h-7 min-w-7 justify-center px-1.5 rounded-md text-[12.5px] font-bold transition-colors duration-150 ${
              aktif ? `bg-white shadow-sm ${k === 'hapus' ? 'text-rose-700' : 'text-blue-700'}` : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}>
            <Ikon size={15} />{aktif && <span className="pr-0.5">{l}</span>}
          </button>
        );
      })}
    </div>
  );
}
