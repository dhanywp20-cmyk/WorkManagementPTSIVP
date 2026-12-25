'use client';
import { memo, useState } from 'react';
import { Camera, Check, ChevronDown, Trash2, X } from 'lucide-react';
import { daftarSn, type ItemBarang, selisihTerima, type SnGanda, type StatusCek } from '@/lib/checklist/barang';
import { DetailTerima } from './DetailTerima';

const kelasIsian = 'min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-base sm:text-[13px] text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-200 focus:border-blue-400';

export const GRID_CEK = 'grid grid-cols-[1.75rem_minmax(0,1fr)_auto] sm:grid-cols-[2rem_minmax(0,1fr)_6.5rem_5.75rem_minmax(0,15rem)] gap-x-3';

const TANPA_FOTO: string[] = [];

function Lencana({ teks, nada }: { teks: string; nada: 'baik' | 'buruk' | 'awas' | 'netral' }) {
  const warna = { baik: 'bg-emerald-50 text-emerald-800 ring-emerald-200', buruk: 'bg-rose-50 text-rose-800 ring-rose-200', awas: 'bg-amber-50 text-amber-800 ring-amber-200', netral: 'bg-slate-100 text-slate-700 ring-slate-200' }[nada];
  return <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-px text-[11px] font-semibold tabular-nums ring-1 ring-inset ${warna}`}>{teks}</span>;
}

export const BarisBarang = memo(function BarisBarang({ it, no, ubah, foto = TANPA_FOTO, ganda, onUbah, onHapus, onFoto, onHapusFoto }: {
  it: ItemBarang; no: number; ubah: boolean; foto?: string[]; ganda?: SnGanda;
  onUbah: (id: string, p: Partial<ItemBarang>) => void; onHapus: (id: string) => void;
  onFoto: (id: string, f: File[]) => void; onHapusFoto: (id: string, i: number) => void;
}) {
  const [detail, setDetail] = useState(false);
  if (ubah) {
    return (
      <li className={`flex flex-wrap sm:flex-nowrap items-center gap-2 px-3 py-2 ${it.grup ? 'bg-slate-50' : ''}`}>
        <span className="w-7 shrink-0 text-center text-[12px] tabular-nums text-slate-500">{it.grup ? '—' : no}</span>
        <input value={it.nama} onChange={e => onUbah(it.id, { nama: e.target.value })}
          placeholder={it.grup ? 'Judul kelompok' : 'Nama barang'} aria-label="Nama barang"
          className={`${kelasIsian} flex-1 basis-40 ${it.grup ? 'font-bold' : ''}`} />
        {!it.grup && (
          <>
            <input value={it.spek} onChange={e => onUbah(it.id, { spek: e.target.value })} placeholder="Merk / tipe" aria-label="Merk / tipe"
              className={`${kelasIsian} basis-full sm:basis-auto sm:w-44 ml-9 sm:ml-0`} />
            <input value={it.qty} onChange={e => onUbah(it.id, { qty: e.target.value })} placeholder="Qty" aria-label="Qty" inputMode="decimal"
              className={`${kelasIsian} w-20 tabular-nums ml-9 sm:ml-0`} />
            <input value={it.satuan} onChange={e => onUbah(it.id, { satuan: e.target.value })} placeholder="Satuan" aria-label="Satuan"
              className={`${kelasIsian} w-24`} />
          </>
        )}
        <button type="button" onClick={() => onHapus(it.id)} title="Hapus baris" aria-label={`Hapus ${it.nama || 'baris'}`}
          className="ml-auto sm:ml-0 w-9 h-9 shrink-0 grid place-items-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
          <Trash2 size={16} />
        </button>
      </li>
    );
  }

  if (it.grup) {
    return <li className="px-3 py-2 bg-slate-100 text-[12px] font-bold uppercase tracking-wide text-slate-700 wrap-break-word">{it.nama}</li>;
  }

  const jumlah = [it.qty, it.satuan].filter(Boolean).join(' ') || '-';
  const atur = (s: StatusCek) => onUbah(it.id, { status: it.status === s ? '' : s });
  const selisih = selisihTerima(it), jumlahSn = daftarSn(it.sn).length;
  const adaDetail = !!selisih || !!it.diterima?.trim() || jumlahSn > 0 || foto.length > 0;
  return (
    <li className={`${GRID_CEK} gap-y-1.5 items-center px-3 py-2.5 ${it.status === 'ok' ? 'bg-emerald-50/60' : it.status === 'tidak' ? 'bg-rose-50/70' : ''}`}>
      <span className="text-center text-[12px] tabular-nums text-slate-500">{no}</span>
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold text-slate-900 wrap-break-word leading-snug">{it.nama || '-'}</p>
        {it.spek && <p className="text-[11.5px] text-slate-500 wrap-break-word">{it.spek}</p>}
        <p className="sm:hidden text-[11.5px] text-slate-600 tabular-nums">Qty: {jumlah}</p>
        <button type="button" onClick={() => setDetail(v => !v)} aria-expanded={detail}
          className="mt-1 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md text-left text-[11.5px] font-semibold text-blue-700 hover:text-blue-900">
          {adaDetail ? (
            <>
              {selisih
                ? <Lencana teks={`Terima ${selisih.diterima} / ${selisih.dipesan}`} nada={selisih.kurang > 0 ? 'buruk' : selisih.kurang < 0 ? 'awas' : 'baik'} />
                : it.diterima?.trim() && <Lencana teks={`Terima ${it.diterima.trim()}`} nada="netral" />}
              {jumlahSn > 0 && <Lencana teks={`SN ${jumlahSn}`} nada="netral" />}
              {!!ganda?.length && <Lencana teks={`${ganda.length} SN ganda`} nada="buruk" />}
              {foto.length > 0 && <Lencana teks={`${foto.length} foto`} nada="netral" />}
            </>
          ) : <span className="inline-flex items-center gap-1"><Camera size={13} /> Qty terima · SN · foto</span>}
          <ChevronDown size={14} className={`transition-transform ${detail ? 'rotate-180' : ''}`} />
        </button>
      </div>
      <span className="hidden sm:block text-[13px] tabular-nums text-slate-700 wrap-break-word">{jumlah}</span>
      <div className="flex gap-1.5 justify-end sm:justify-center" role="group" aria-label={`Hasil cek ${it.nama}`}>
        <button type="button" onClick={() => atur('ok')} aria-pressed={it.status === 'ok'} title="Sesuai / ada"
          className={`w-10 h-10 sm:w-9 sm:h-9 grid place-items-center rounded-lg border transition-colors ${it.status === 'ok'
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-700 hover:border-emerald-300'}`}>
          <Check size={18} strokeWidth={2.75} />
        </button>
        <button type="button" onClick={() => atur('tidak')} aria-pressed={it.status === 'tidak'} title="Tidak sesuai / tidak ada"
          className={`w-10 h-10 sm:w-9 sm:h-9 grid place-items-center rounded-lg border transition-colors ${it.status === 'tidak'
            ? 'bg-rose-600 border-rose-600 text-white'
            : 'bg-white border-slate-200 text-slate-400 hover:text-rose-700 hover:border-rose-300'}`}>
          <X size={18} strokeWidth={2.75} />
        </button>
      </div>
      <input value={it.ket} onChange={e => onUbah(it.id, { ket: e.target.value })} aria-label={`Keterangan ${it.nama}`}
        placeholder={it.status === 'tidak' ? 'Kenapa? (kurang 1, rusak, ...)' : 'Keterangan'}
        className={`${kelasIsian} col-start-2 col-span-2 sm:col-start-auto sm:col-span-1 w-full ${it.status === 'tidak' && !it.ket ? 'border-rose-200' : ''}`} />
      {detail && <DetailTerima it={it} foto={foto} ganda={ganda} onUbah={onUbah} onFoto={onFoto} onHapusFoto={onHapusFoto} />}
    </li>
  );
});
