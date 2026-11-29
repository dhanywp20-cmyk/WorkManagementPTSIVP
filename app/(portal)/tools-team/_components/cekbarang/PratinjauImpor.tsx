'use client';
import type { ItemBarang } from '@/lib/checklist/barang';

export interface Impor { nama: string; items: ItemBarang[]; buang: Set<string>; project?: string }

const kelasTombol = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60';

export function PratinjauImpor({ impor, adaDaftar, onUbah, onPakai, onBatal }: {
  impor: Impor; adaDaftar: boolean; onUbah: (x: Impor) => void; onPakai: (cara: 'ganti' | 'tambah') => void; onBatal: () => void;
}) {
  const dipakai = impor.items.filter(it => !impor.buang.has(it.id) && !it.grup).length;
  const alih = (id: string) => {
    const buang = new Set(impor.buang);
    if (buang.has(id)) buang.delete(id); else buang.add(id);
    onUbah({ ...impor, buang });
  };
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-slate-700">
        Terbaca <b>{impor.items.filter(it => !it.grup).length} barang</b> dari <b className="break-all">{impor.nama}</b>. Hilangkan centang baris yang bukan barang.
      </p>
      <ul className="max-h-88 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
        {impor.items.map(it => (
          <li key={it.id}>
            <label className={`flex items-start gap-3 px-3 py-2 cursor-pointer ${it.grup ? 'bg-slate-100' : ''} ${impor.buang.has(it.id) ? 'opacity-45' : ''}`}>
              <input type="checkbox" checked={!impor.buang.has(it.id)} onChange={() => alih(it.id)} className="mt-0.5 w-4 h-4 accent-blue-700 shrink-0" />
              <span className="flex-1 min-w-0">
                <span className={`block text-[13px] wrap-break-word ${it.grup ? 'font-bold uppercase tracking-wide text-slate-700 text-[12px]' : 'font-semibold text-slate-900'}`}>{it.nama}</span>
                {it.spek && <span className="block text-[11.5px] text-slate-500 wrap-break-word">{it.spek}</span>}
              </span>
              {!it.grup && <span className="shrink-0 text-[12.5px] tabular-nums text-slate-600">{[it.qty, it.satuan].filter(Boolean).join(' ') || '-'}</span>}
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onPakai('ganti')} disabled={!dipakai}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60">
          {adaDaftar ? `Ganti daftar dengan ${dipakai} barang` : `Pakai ${dipakai} barang`}
        </button>
        {adaDaftar && <button type="button" onClick={() => onPakai('tambah')} disabled={!dipakai} className={kelasTombol}>Tambahkan ke daftar</button>}
        <button type="button" onClick={onBatal} className={kelasTombol}>Batal</button>
      </div>
    </div>
  );
}
