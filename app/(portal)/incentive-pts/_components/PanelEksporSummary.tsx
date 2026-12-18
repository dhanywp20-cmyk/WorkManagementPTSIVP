'use client';

import { useEffect, useRef, useState } from 'react';
import { Keterangan } from '@/components/shared/Keterangan';
import { useKonteksInsentif } from './konteks-insentif';
import { type BrandEkspor, type IsiEkspor, LABEL_BRAND_EKSPOR, LABEL_ISI_EKSPOR } from './ekspor-pilihan';

function Pilihan<T extends string>({ label, nilai, opsi, ubah }: { label: string; nilai: T; opsi: Record<T, string>; ubah: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-[11px] font-bold text-slate-500 mb-1">{label}</p>
      <div className="flex gap-1 p-1 rounded-lg bg-slate-100">
        {(Object.keys(opsi) as T[]).map(k => (
          <button key={k} type="button" aria-pressed={nilai === k} onClick={() => ubah(k)}
            className={`flex-1 px-2 py-1.5 rounded-md text-xs font-semibold transition-colors ${nilai === k ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>
            {opsi[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PanelEksporSummary() {
  const k = useKonteksInsentif();
  const { exporting, handleExportSummary, pilihanEkspor: p, setPilihanEkspor, calonEkspor } = k.ekspor;
  const { bastYearsProjects } = k.proyek;
  const [buka, setBuka] = useState(false);
  const bungkus = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => { if (!bungkus.current?.contains(e.target as Node)) setBuka(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBuka(false); };
    document.addEventListener('mousedown', luar);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', luar); document.removeEventListener('keydown', esc); };
  }, [buka]);
  const tanpaNominal = calonEkspor.filter(x => !(x.incentive_value || 0)).length;
  const jalankan = async () => { await handleExportSummary(); setBuka(false); };
  return (
    <div ref={bungkus} className="relative">
      <button type="button" onClick={() => setBuka(v => !v)} aria-expanded={buka} aria-haspopup="dialog" disabled={exporting}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed">
        {exporting ? <div className="w-3 h-3 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" /> : '📊'} Export Summary
        <span aria-hidden className="text-slate-400">▾</span>
      </button>
      {buka && (
        <div role="dialog" aria-label="Pilihan Export Summary"
          className="absolute right-0 top-full mt-2 z-30 w-[min(21rem,90vw)] rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg space-y-3">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold text-slate-800">Export Summary (Excel)</p>
            <Keterangan>
              Semua project: project yang belum ada nominal tetap tercantum di daftar dengan tanda &quot;belum input&quot; dan tidak ikut dijumlah.
              Sudah ada tahapan: hanya project yang tahapan pembayarannya sudah dibuat, cocok untuk berkas pengajuan.
              MVI saja / IVP saja: project Kedua Brand ikut tercantum; project yang brand-nya belum diisi hanya ikut di Semua brand.
            </Keterangan>
          </div>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-500">Tahun BAST</span>
            <select value={p.tahun ?? ''} onChange={e => setPilihanEkspor({ ...p, tahun: e.target.value === '' ? null : Number(e.target.value) })}
              className="mt-1 w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 outline-hidden focus:ring-2 focus:ring-rose-400">
              <option value="">Semua tahun</option>
              {bastYearsProjects.map(y => <option key={y} value={y}>Tahun {y}</option>)}
            </select>
          </label>
          <Pilihan<BrandEkspor> label="Brand" nilai={p.brand} opsi={LABEL_BRAND_EKSPOR} ubah={brand => setPilihanEkspor({ ...p, brand })} />
          <Pilihan<IsiEkspor> label="Isi" nilai={p.isi} opsi={LABEL_ISI_EKSPOR} ubah={isi => setPilihanEkspor({ ...p, isi })} />
          <p className="text-xs text-slate-600" aria-live="polite">
            <b className="text-slate-800">{calonEkspor.length}</b> project
            {tanpaNominal > 0 && <> · <b className="text-amber-700">{tanpaNominal}</b> belum ada nominal</>}
          </p>
          <button type="button" onClick={jalankan} disabled={exporting || calonEkspor.length === 0}
            className="w-full px-3 py-2 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed">
            {calonEkspor.length === 0 ? 'Tidak ada project untuk pilihan ini' : `Export ${calonEkspor.length} project`}
          </button>
        </div>
      )}
    </div>
  );
}
