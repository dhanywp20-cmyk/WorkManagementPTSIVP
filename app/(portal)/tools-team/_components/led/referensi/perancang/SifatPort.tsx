'use client';
import { Copy, Trash2 } from 'lucide-react';
import { JENIS_PORT, nomorLan, portLan } from '@/lib/av/led/panel-rancangan';
import { sel } from '../Komponen';
import type { Perancang } from './usePerancang';

const kelas = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-slate-50';

export function SifatPort({ a }: { a: Perancang }) {
  const { panel, pilihan, lan } = a;
  const terpilih = [...pilihan].filter(i => i < panel.port.length);
  if (!terpilih.length) {
    return (
      <p className="min-h-11 text-[12px] leading-relaxed text-slate-600">
        Geser colokan untuk memindahkannya. Klik satu colokan untuk mengganti tulisannya atau menghapusnya. Tahan Shift untuk memilih beberapa sekaligus.
      </p>
    );
  }
  const i = terpilih[0], satu = terpilih.length === 1 ? panel.port[i] : null;
  const sama = terpilih.every(x => panel.port[x].label === panel.port[i].label);
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-2">
      <span className="text-[12.5px] font-bold text-slate-800">{satu ? JENIS_PORT.find(x => x.j === satu.j)?.nama : `${terpilih.length} colokan dipilih`}</span>
      <label className="inline-flex items-center gap-1.5 text-[12px] text-slate-700">Tulisan
        <input type="text" maxLength={24} value={sama ? panel.port[i].label : ''} placeholder={sama ? 'tanpa tulisan' : 'berbeda-beda'}
          onChange={e => a.ubahLabel(e.target.value)} className={`${sel} w-40`} />
      </label>
      {satu && portLan(satu) && (
        <label className="inline-flex items-center gap-1.5 text-[12px] text-slate-700">Port nomor
          <select value={nomorLan(panel, i)} onChange={e => a.ubahNomor(i, Number(e.target.value))} className={sel}>
            {Array.from({ length: lan }, (_, n) => <option key={n} value={n + 1}>{n + 1}</option>)}
          </select>
        </label>
      )}
      <button type="button" onClick={a.salin} className={kelas}><Copy size={14} /> Gandakan</button>
      <button type="button" onClick={a.hapus} className={`${kelas} hover:!bg-rose-50 hover:!text-rose-700`}><Trash2 size={14} /> Hapus</button>
    </div>
  );
}
