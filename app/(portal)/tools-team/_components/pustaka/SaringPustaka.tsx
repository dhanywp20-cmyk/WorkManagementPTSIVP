'use client';
import { SlidersHorizontal, X } from 'lucide-react';
import type { JenisPustaka } from '@/lib/pustaka/inti';
import { bidangAngka, punyaThrow, type Saring, SARING_KOSONG, saringAktif } from '@/lib/pustaka/saring';

const isian = 'rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-base sm:text-[13px] tabular-nums';

export function SaringPustaka({ jenis, s, onUbah, jumlah, total }: { jenis: JenisPustaka; s: Saring; onUbah: (s: Saring) => void; jumlah: number; total: number }) {
  const bidang = bidangAngka(jenis), k = s.k || bidang[0]?.k || '';
  const b = bidang.find(x => x.k === k);
  if (!bidang.length) return null;
  const ubah = (p: Partial<Saring>) => onUbah({ ...s, k, ...p });
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12.5px] text-slate-700" role="group" aria-label="Saring spesifikasi">
      <SlidersHorizontal size={15} className="shrink-0 text-slate-500" />
      <select value={k} onChange={e => ubah({ k: e.target.value })} aria-label="Spesifikasi yang disaring" className={isian}>
        {bidang.map(x => <option key={x.k} value={x.k}>{x.l}</option>)}
      </select>
      <input inputMode="decimal" value={s.min} onChange={e => ubah({ min: e.target.value })} placeholder="min" aria-label={`${b?.l ?? ''} minimal`} className={`${isian} w-20`} />
      <span aria-hidden="true">–</span>
      <input inputMode="decimal" value={s.maks} onChange={e => ubah({ maks: e.target.value })} placeholder="maks" aria-label={`${b?.l ?? ''} maksimal`} className={`${isian} w-20`} />
      {b?.satuan && <span className="text-slate-500">{b.satuan}</span>}
      {punyaThrow(jenis) && (
        <label className="inline-flex items-center gap-1.5 sm:ml-2" title="Jarak lensa ke layar ÷ lebar gambar. Hanya proyektor yang lensanya bisa mencapai angka ini yang tampil.">
          Cocok throw ratio
          <input inputMode="decimal" value={s.throwPerlu} onChange={e => ubah({ throwPerlu: e.target.value })} placeholder="mis. 1,5" className={`${isian} w-20`} />
        </label>
      )}
      <span className="ml-auto font-semibold tabular-nums">{saringAktif(s) ? `${jumlah} dari ${total}` : `${total} entri`}</span>
      {saringAktif(s) && (
        <button type="button" onClick={() => onUbah(SARING_KOSONG)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-bold text-slate-600 hover:bg-white"><X size={13} /> Hapus saring</button>
      )}
    </div>
  );
}
