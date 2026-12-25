'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import { denganNilai } from '@/lib/pengaturan/daftar-pilihan';
import type { KFEntry } from '../FillDetailModal';

interface FieldDemoProductProps {
  entry: KFEntry;
  upd: (i: number, p: Partial<KFEntry>) => void;
  idx: number;
  daftarDivisi: string[];
  daftarKebutuhan: string[];
  toggleK: (i: number, k: string) => void;
  dc: { accent: string; light: string; grad: string; };
}

export function FieldDemoProduct({ entry, upd, idx, daftarDivisi, daftarKebutuhan, toggleK, dc }: FieldDemoProductProps) {
  return (
    <>
      <div>
        <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🏢" />Tamu Instansi</label>
        <input value={entry.tamu_instansi} onChange={e=>upd(idx,{tamu_instansi:e.target.value})}
          className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}} placeholder="Nama instansi / perusahaan tamu..."/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="👤" />Nama Sales</label>
          <input value={entry.nama_sales} onChange={e=>upd(idx,{nama_sales:e.target.value})}
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}} placeholder="Nama sales..."/>
        </div>
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🏷" />Division</label>
          <select aria-label="Pilih Division" value={entry.sales_division} onChange={e=>upd(idx,{sales_division:e.target.value})}
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden bg-white" style={{border:'1px solid rgba(0,0,0,0.12)'}}>
            <option value="">Pilih Division</option>
            {daftarDivisi.map(d=><option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🎯" />Kebutuhan</label>
        <div className="grid grid-cols-2 gap-1.5">
          {denganNilai(daftarKebutuhan, entry.kebutuhan).map(k=>{
            const chk=entry.kebutuhan.includes(k);
            return(
              <button key={k} type="button" onClick={()=>toggleK(idx,k)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-left transition-all"
                style={chk?{borderColor:dc.accent,background:`${dc.accent}12`,color:dc.accent}:{borderColor:'rgba(0,0,0,0.1)',background:'rgba(255,255,255,0.5)',color:'#64748b'}}>
                <div className="w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0"
                  style={chk?{borderColor:dc.accent,background:dc.accent}:{borderColor:'#d1d5db',background:'white'}}>
                  {chk&&<svg aria-hidden="true" focusable="false" className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                  </svg>}
                </div>
                <span className="text-xs font-semibold leading-tight">{k}</span>
              </button>
            );
          })}
        </div>
        {entry.kebutuhan.length>0&&(
          <div className="mt-2 p-2.5 rounded-xl flex flex-wrap gap-1.5" style={{background:'rgba(0,0,0,0.03)',border:'1px solid rgba(0,0,0,0.08)'}}>
            {entry.kebutuhan.map(k=><span key={k} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-white" style={{background:dc.grad}}>
              {k}
              <button aria-label="Tutup" onClick={()=>toggleK(idx,k)} className="ml-0.5 opacity-80">✕</button>
            </span>)}
          </div>
        )}
      </div>
    </>
  );
}
