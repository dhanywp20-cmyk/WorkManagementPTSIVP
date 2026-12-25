'use client';
import { LABEL_JENIS } from '@/lib/av/led/referensi-butir';
import { idBaris } from './Komponen';
import type { ReferensiLED } from './useReferensiLED';

const tombol = 'rounded-lg border border-rose-300 bg-white px-2 py-1 text-[12px] font-bold text-rose-800 hover:bg-rose-100';

export function PanelKembar({ refLED, onSebelumTunjuk }: { refLED: ReferensiLED; onSebelumTunjuk: () => void }) {
  const { baris, bereskan, kembar, tim } = refLED;
  if (!kembar.length) return null;
  const tunjuk = (jenis: string, i: number) => {
    onSebelumTunjuk();
    setTimeout(() => {
      const el = document.getElementById(idBaris(jenis, i));
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el?.querySelector<HTMLElement>('input:not(:disabled), select:not(:disabled)')?.focus({ preventScroll: true });
      el?.animate([{ outline: '3px solid #e11d48', outlineOffset: '-3px' }, { outline: '3px solid transparent', outlineOffset: '-3px' }], { duration: 2500 });
    }, 60);
  };
  return (
    <section id="ref-kembar" aria-label="Baris kembar" className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12.5px] text-rose-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p><b>{kembar.length} nama tercatat kembar.</b> Selesaikan terlebih dahulu sebelum dikirim ke tim.</p>
        {tim.bolehTambah && <button type="button" onClick={() => bereskan()} className="rounded-lg bg-rose-700 px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-rose-800">Selesaikan semua</button>}
      </div>
      <ul className="max-h-60 space-y-1.5 overflow-y-auto">
        {kembar.map(k => (
          <li key={k.kunci} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-rose-200 pt-1.5">
            <span className="min-w-0 flex-1 basis-60"><b>{LABEL_JENIS[k.jenis]} {k.nama}</b><span className="block">{k.sama ? 'Spesifikasinya sama' : `Beda ${k.beda}`}</span></span>
            {k.jenis !== 'brand' && k.baris.map(i => (
              <button key={i} type="button" onClick={() => tunjuk(k.jenis, i)} className={tombol}>Baris {i + 1}{baris[k.jenis][i]?.baru ? ' (baru)' : ''}</button>
            ))}
            {tim.bolehTambah && <button type="button" onClick={() => bereskan(k.kunci)} className={tombol}>{k.sama ? 'Gabungkan' : 'Bedakan namanya'}</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
