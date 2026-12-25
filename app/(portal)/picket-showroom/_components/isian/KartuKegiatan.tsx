'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { denganNilai } from '@/lib/pengaturan/daftar-pilihan';
import type { Kelompok } from '@/lib/kelompok/dasar';
import { JenisKegiatan, UserRow, ProdukLain } from '../shared';
import { FieldDemoProduct } from './FieldDemoProduct';
import { FieldKegiatanLain } from './FieldKegiatanLain';
import type { KFEntry } from '../FillDetailModal';

interface KartuKegiatanProps {
  idx: number;
  dc: { accent: string; light: string; grad: string; };
  entries: KFEntry[];
  setDirty: Dispatch<SetStateAction<boolean>>;
  setEntries: Dispatch<SetStateAction<KFEntry[]>>;
  entry: KFEntry;
  upd: (i: number, p: Partial<KFEntry>) => void;
  daftarKegiatan: string[];
  daftarProduk: string[];
  toggleP: (i: number, p: string) => void;
  updProdukLain: (i: number, j: number, p: Partial<ProdukLain>) => void;
  rmProdukLain: (i: number, j: number) => void;
  addProdukLain: (i: number) => void;
  daftarDivisi: string[];
  daftarKebutuhan: string[];
  toggleK: (i: number, k: string) => void;
  kelompokPTSList: Kelompok[];
  ptUsers: (UserRow & { id: string; full_name: string; })[];
  getPTSTeamLabel: (name: string) => string;
}

export function KartuKegiatan({
  idx, dc, entries, setDirty, setEntries, entry, upd, daftarKegiatan, daftarProduk, toggleP, updProdukLain,
  rmProdukLain, addProdukLain, daftarDivisi, daftarKebutuhan, toggleK, kelompokPTSList, ptUsers, getPTSTeamLabel,
}: KartuKegiatanProps) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{border:`1.5px solid ${dc.accent}30`,background:'rgba(255,255,255,0.7)'}}>
      <div className="flex items-center justify-between px-4 py-2.5" style={{background:dc.light,borderBottom:`1px solid ${dc.accent}20`}}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white" style={{background:dc.grad}}>{idx+1}</div>
          <span className="text-xs font-bold" style={{color:dc.accent}}>Kegiatan {idx+1}</span>
        </div>
        {entries.length>1&&<button
          onClick={()=>{setDirty(true);setEntries(p=>p.filter((_,i)=>i!==idx));}}
          className="text-xs font-bold px-2 py-1 rounded-lg text-red-600 hover:bg-red-50"
          style={{border:'1px solid rgba(220,38,38,0.3)'}}
        ><IkonTeks nama="🗑" />Hapus</button>}
      </div>
      <div className="p-4 space-y-4">
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🎯" />Jenis Kegiatan</label>
          <select aria-label="🎯 Jenis Kegiatan" value={entry.jenis_kegiatan} onChange={e=>upd(idx,{jenis_kegiatan:e.target.value as JenisKegiatan})}
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden bg-white" style={{border:'1px solid rgba(0,0,0,0.12)'}}>
            {denganNilai(daftarKegiatan, entry.jenis_kegiatan).map(j=><option key={j} value={j}>{j}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🕐" />Jam Mulai</label>
            <input aria-label="🕐 Jam Mulai" type="time" value={entry.jam_mulai} onChange={e=>upd(idx,{jam_mulai:e.target.value})}
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}}/>
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="🕐" />Jam Selesai</label>
            <input aria-label="🕐 Jam Selesai" type="time" value={entry.jam_selesai} onChange={e=>upd(idx,{jam_selesai:e.target.value})}
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}}/>
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="📦" />Produk</label>
          <div className="grid grid-cols-2 gap-1.5">
            {denganNilai(daftarProduk, entry.produk).map(p=>{
              const chk=entry.produk.includes(p);
              return(
                <button key={p} type="button" onClick={()=>toggleP(idx,p)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-left transition-all"
                  style={chk?{borderColor:dc.accent,background:`${dc.accent}12`,color:dc.accent}:{borderColor:'rgba(0,0,0,0.1)',background:'rgba(255,255,255,0.5)',color:'#64748b'}}>
                  <div className="w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0"
                    style={chk?{borderColor:dc.accent,background:dc.accent}:{borderColor:'#d1d5db',background:'white'}}>
                    {chk&&<svg aria-hidden="true" focusable="false" className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                    </svg>}
                  </div>
                  <span className="text-xs font-semibold leading-tight">{p}</span>
                </button>
              );
            })}
          </div>
          {entry.produk.length>0&&(
            <div className="mt-2 p-2.5 rounded-xl flex flex-wrap gap-1.5" style={{background:'rgba(0,0,0,0.03)',border:'1px solid rgba(0,0,0,0.08)'}}>
              {entry.produk.map(p=><span key={p} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-white" style={{background:dc.grad}}>
                {p}
                <button aria-label="Tutup" onClick={()=>toggleP(idx,p)} className="ml-0.5 opacity-80">✕</button>
              </span>)}
            </div>
          )}
        </div>
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="⚡" />Produk Lain (di luar list) - beban daya</label>
          {entry.produk_lain.length===0&&(
            <p className="text-[11px] text-slate-500 mb-2">Tambah bila ada unit temporer di luar list. Beban dayanya dicatat (Watt); jam hidupnya mengikuti jam mulai/selesai kegiatan ini.</p>
          )}
          <div className="space-y-2">
            {entry.produk_lain.map((pl,j)=>(
              <div key={j} className="flex items-center gap-2">
                <input value={pl.nama} onChange={e=>updProdukLain(idx,j,{nama:e.target.value})} placeholder="Nama barang (mis. Genset event)"
                  className="flex-1 rounded-xl px-3 py-2 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}}/>
                <div className="relative w-28 shrink-0">
                  <input type="number" min={0} value={pl.watt||''} onChange={e=>updProdukLain(idx,j,{watt:Number(e.target.value)||0})} placeholder="Watt"
                    className="w-full rounded-xl pl-3 pr-8 py-2 text-sm outline-hidden" style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}}/>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-500">W</span>
                </div>
                <button
                  aria-label="Tutup"
                  type="button"
                  onClick={()=>rmProdukLain(idx,j)}
                  className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                  style={{border:'1px solid rgba(220,38,38,0.25)'}}
                >✕</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={()=>addProdukLain(idx)}
            className="mt-2 w-full py-2 rounded-xl border-2 border-dashed text-xs font-bold flex items-center justify-center gap-1.5"
            style={{borderColor:`${dc.accent}50`,color:dc.accent,background:`${dc.accent}06`}}>
            + Tambah Produk Lain
          </button>
          {entry.produk_lain.length>0&&(
            <p className="text-[11px] text-slate-500 mt-1.5">Total beban daya tambahan: <strong>{entry.produk_lain.reduce((s,p)=>s+(p.watt||0),0).toLocaleString('id-ID')} W</strong></p>
          )}
        </div>
        {entry.jenis_kegiatan==='Demo Product'&&(
          <FieldDemoProduct
            entry={entry} upd={upd} idx={idx} daftarDivisi={daftarDivisi} daftarKebutuhan={daftarKebutuhan}
            toggleK={toggleK} dc={dc}
          />
        )}
        {entry.jenis_kegiatan!=='Demo Product'&&(
          <FieldKegiatanLain
            entry={entry} upd={upd} idx={idx} kelompokPTSList={kelompokPTSList} ptUsers={ptUsers}
            getPTSTeamLabel={getPTSTeamLabel}
          />
        )}
      </div>
    </div>
  );
}
