'use client';
import { useMemo, useState } from 'react';
import { Replace, Search, X } from 'lucide-react';
import { Keterangan } from '@/components/ui/Keterangan';
import { FOTO_PRODUK } from '@/lib/sld/katalog/foto-produk';
import { daftarPengganti, gantiUnit, perangkatPengganti, templatSama, timCocok, type SumberGanti } from '@/lib/sld/ganti-unit';
import { urlFotoTim } from '@/lib/sld/katalog/tim';
import type { Perangkat } from '@/lib/sld/tipe';
import { Centang, kelasKecil } from '../properti/Isian';
import { MiniIkon } from '../panel/PanelKatalog';
import type { KeadaanSLD } from '../useKeadaanSLD';
import type { KatalogTim } from '../useKatalogTim';

const KARTU = 'relative flex flex-col items-center gap-0.5 rounded-lg border bg-white px-1 pt-1 pb-1.5 text-center transition-colors duration-150 '
  + 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-300';
const GAMBAR = 'w-14 h-9 object-contain';
const NAMA = 'text-[10.5px] font-semibold leading-tight text-slate-700 line-clamp-2';

export function GantiPerangkat({ a, p, tim, onTutup }: { a: KeadaanSLD; p: Perangkat; tim?: KatalogTim; onTutup: () => void }) {
  const [cari, setCari] = useState('');
  const [tetapNama, setTetapNama] = useState(false);
  const daftar = useMemo(() => daftarPengganti(p, cari), [p, cari]);
  const dariTim = tim ? timCocok(tim.daftar, cari) : [];
  const ganti = (s: SumberGanti) => { a.ubahPerangkat(p.id, gantiUnit(p, perangkatPengganti(s), tetapNama)); onTutup(); };
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-2 space-y-2" role="group" aria-label="Ganti unit perangkat">
      <div className="flex items-center gap-1.5">
        <Replace size={15} className="text-blue-700 shrink-0" aria-hidden="true" />
        <p className="text-[12.5px] font-bold text-slate-800">Ganti unit dengan</p>
        <Keterangan>
          Posisi, kabel, No. BOM, qty, peran, label &amp; putaran tetap. Gambar, ukuran, kategori, model, port &amp; keterangan ikut perangkat baru. Bisa dibatalkan dengan Ctrl+Z.
        </Keterangan>
        <button type="button" onClick={onTutup} aria-label="Tutup ganti unit" title="Tutup"
          className="ml-auto grid place-items-center w-7 h-7 rounded-lg text-slate-500 hover:bg-white hover:text-slate-800"><X size={15} /></button>
      </div>
      <label className="relative block">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input autoFocus value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari perangkat pengganti..." aria-label="Cari perangkat pengganti"
          onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onTutup(); } }} className={`${kelasKecil} !pl-8`} />
      </label>
      <Centang label="Tetap pakai nama & keterangan lama" nilai={tetapNama} onUbah={setTetapNama} />
      <div className="grid grid-cols-3 gap-1 max-h-64 overflow-y-auto pr-0.5">
        {dariTim.map(t => (
          <button key={`tim-${t.id}`} type="button" onClick={() => ganti({ tim: t })} title={`${t.nama} · ${t.kategori} (katalog tim)`}
            className={`${KARTU} border-blue-200 hover:border-blue-400 hover:bg-blue-50`}>
            {t.adaFoto ? <img src={urlFotoTim(t.id, t.versi)} alt="" loading="lazy" className={GAMBAR} /> : <MiniIkon ikon={t.ikon} className="w-14 h-9" />}
            <span className={NAMA}>{t.nama}</span>
            <span className="absolute top-0.5 right-1 text-[9px] font-bold uppercase text-blue-700">Tim</span>
          </button>
        ))}
        {daftar.map(t => {
          const kini = templatSama(t, p);
          return (
            <button key={t.k} type="button" onClick={() => ganti({ k: t.k })} disabled={kini} aria-current={kini || undefined} title={`${t.nama} · ${t.kategori}`}
              className={`${KARTU} ${kini ? 'border-blue-500 ring-2 ring-blue-200 cursor-default' : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/60'}`}>
              {t.foto && FOTO_PRODUK[t.foto] ? <img src={FOTO_PRODUK[t.foto].src} alt="" className={GAMBAR} /> : <MiniIkon ikon={t.ikon} className="w-14 h-9" />}
              <span className={NAMA}>{t.nama}</span>
              {kini && <span className="absolute top-0.5 right-1 text-[9px] font-bold uppercase text-blue-700">Kini</span>}
            </button>
          );
        })}
        {!dariTim.length && !daftar.length && <p className="col-span-3 py-2 text-center text-[12px] text-slate-500">Tidak ada perangkat yang cocok.</p>}
      </div>
    </div>
  );
}
