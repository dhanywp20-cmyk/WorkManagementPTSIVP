'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { labelKelompokPTS } from '@/lib/kelompok/inti';
import { tukarPilihan, ActionGroup, ViewIconBtn, EditIconBtn, DeleteIconBtn } from '@/components';
import type { PiketRow, UserRow } from '@/lib/piket/inti';
import { bacaPicPiket, TEAM_LABEL, DEFAULT_TEAM_COLOR, KEGIATAN_COLORS, KegiatanEntry } from './shared';

interface BarisPiketProps {
  row: PiketRow;
  kgIdx: number;
  kgToShow: KegiatanEntry[] | null[];
  todayRow: boolean;
  isHoliday: boolean;
  isVirtual: boolean;
  idx: number;
  dc: { accent: string; light: string; grad: string; };
  countdownBadge: { label: string; color: string; } | null;
  kg: KegiatanEntry | null;
  ptUsers: UserRow[];
  formatTime: (timeStr: string) => string;
  setFilterInstansi: Dispatch<SetStateAction<string[]>>;
  setViewDetail: Dispatch<SetStateAction<PiketRow | null>>;
  bolehIsi: boolean;
  handleFillVirtual: (row: PiketRow) => Promise<void>;
  setFillDetail: Dispatch<SetStateAction<PiketRow | null>>;
  isAdmin: boolean;
  handleDeleteRow: (row: PiketRow) => void;
  toggleHoliday: (date: string) => Promise<void>;
}

export function BarisPiket({
  row, kgIdx, kgToShow, todayRow, isHoliday, isVirtual, idx, dc, countdownBadge, kg, ptUsers, formatTime,
  setFilterInstansi, setViewDetail, bolehIsi, handleFillVirtual, setFillDetail, isAdmin, handleDeleteRow,
  toggleHoliday,
}: BarisPiketProps) {
  return (
    <tr className="stagger-item transition-all duration-150"
      style={{borderBottom:kgIdx===kgToShow.length-1?(todayRow?'2px solid #16a34a60':isHoliday?'2px solid #fca5a580':'2px solid #cbd5e1'):'1px solid #e2e8f0',
        background:isHoliday?'color-mix(in srgb, var(--color-red-100, #fee2e2) 45%, transparent)':todayRow?'rgba(22,163,74,0.10)':isVirtual?'rgba(148,163,184,0.04)'
          :idx%2===0?'var(--permukaan)':'color-mix(in srgb, var(--color-blue-100, #dbeafe) 38%, transparent)'}}>
      {kgIdx===0&&(
        <>
          <td className="px-3 py-3 text-gray-500 text-xs align-middle" rowSpan={kgToShow.length} style={{borderRight:'1px solid #cbd5e1',verticalAlign:'middle'}}>{idx+1}</td>
          <td className="px-3 py-3 align-middle" rowSpan={kgToShow.length} style={{borderRight:'1px solid #cbd5e1',verticalAlign:'middle'}}>
            <div className="flex flex-col" style={{borderLeft:`3px solid ${dc.accent}`,paddingLeft:'6px'}}>
              <span className="text-base font-black leading-tight" style={{color:dc.accent}}>{new Date(row.day_date+'T00:00:00').getDate()}</span>
              <span className="text-[10px] font-bold" style={{color:dc.accent}}>{new Date(row.day_date+'T00:00:00').toLocaleDateString('id-ID',{month:'short',year:'2-digit'})}</span>
              <span className="text-xs font-bold mt-0.5" style={{color:dc.accent}}>{row.day_of_week}</span>
              {todayRow&&<span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md text-white mt-0.5 w-fit" style={{background:dc.accent,boxShadow:`0 2px 6px ${dc.accent}50`}}><IkonTeks nama="📍" />HARI INI</span>}
              {countdownBadge&&<span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md mt-0.5 w-fit" style={{background:`${countdownBadge.color}15`,color:countdownBadge.color,border:`1px solid ${countdownBadge.color}40`}}>
                {countdownBadge.label}
              </span>}
              {isHoliday&&<span className="text-[11px] font-black px-2 py-0.5 rounded-full text-white mt-0.5 w-fit" style={{background:'#dc2626',letterSpacing:'0.03em'}}><IkonTeks nama="🎌" />LIBUR</span>}
            </div>
          </td>
          <td className="px-3 py-3 align-middle" rowSpan={kgToShow.length} style={{borderRight:'1px solid #cbd5e1',verticalAlign:'middle'}}>
            <div className="space-y-1.5">
              {(()=>{
                const picBaris=bacaPicPiket(row);
                if(!picBaris) return <span className="text-gray-400 text-xs">—</span>;
                const team=labelKelompokPTS(picBaris.team_type)||picBaris.team_type;
                const tc=TEAM_LABEL[team]??DEFAULT_TEAM_COLOR;
                return(
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0" style={{background:tc.dot}}>{picBaris.name.charAt(0).toUpperCase()}</div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-slate-800 truncate leading-tight">{picBaris.name}</p>
                      <span className="text-[10px] font-bold uppercase" style={{color:tc.text}}>{team}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </td>
        </>
      )}
      <td className="px-3 py-2.5 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?(
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold border-b-2 pb-0.5 w-fit"
              style={{color:KEGIATAN_COLORS[kg.jenis_kegiatan]||dc.accent,borderBottomColor:KEGIATAN_COLORS[kg.jenis_kegiatan]||dc.accent}}>
              {kg.jenis_kegiatan}
            </span>
            {kg.jenis_kegiatan==='RnD'&&(kg as any).team_rnd&&(
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[10px] font-semibold text-violet-500"><Ikon nama="👥" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                <span className="text-[10px] font-semibold text-violet-700">{(kg as any).team_rnd}</span>
                {(()=>{
                  const u=ptUsers.find(x=>x.full_name===(kg as any).team_rnd);
                  const teamLabel=u?.team_type?labelKelompokPTS(u.team_type):'';
                  const tc=teamLabel?TEAM_LABEL[teamLabel]:null;
                  return tc?<span className="text-[10px] font-black px-1 py-0.5 rounded-sm text-white" style={{background:tc.dot}}>{teamLabel}</span>:null;
                })()}
              </div>
            )}
            {kg.jenis_kegiatan==='Demo Product'&&kg.kebutuhan&&kg.kebutuhan.length>0&&(
              <div className="flex flex-col gap-0.5 mt-0.5">
                {kg.kebutuhan.map(k=>(
                  <span key={k} className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 leading-tight">
                    <span className="w-1 h-1 rounded-full shrink-0" style={{background:dc.accent}}/>
                    {k}
                  </span>
                ))}
              </div>
            )}
          </div>
        ):<span className="text-gray-400 text-xs">—</span>}
      </td>
      <td className="px-3 py-3 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?.jam_mulai?(
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1"><span className="text-[10px] font-bold text-slate-500 w-10 shrink-0">Mulai</span><span className="text-sm font-bold text-slate-700">{formatTime(kg.jam_mulai)}</span></div>
            <div className="flex items-center gap-1"><span className="text-[10px] font-bold text-slate-500 w-10 shrink-0">Selesai</span><span className="text-sm font-bold text-slate-700">{formatTime(kg.jam_selesai)}</span></div>
          </div>
        ):<span className="text-gray-400 text-xs">—</span>}
      </td>
      <td className="px-3 py-3 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?.produk&&kg.produk.length>0?(
          <div className="flex flex-col gap-0.5">
            {kg.produk.map(p=><span key={p} className="text-[12px] font-semibold" style={{color:dc.accent}}>{p}</span>)}
          </div>
        ):<span className="text-gray-400 text-xs">—</span>}
      </td>
      <td className="px-3 py-3 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?.tamu_instansi?(
          <button onClick={()=>setFilterInstansi(p=>tukarPilihan(p,kg.tamu_instansi!))} className="flex items-center gap-1 hover:opacity-80 text-left">
            <span><Ikon nama="🏢" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <span className="text-xs font-semibold text-slate-700 underline decoration-dotted">{kg.tamu_instansi}</span>
          </button>
        ):<span className="text-gray-400 text-xs">—</span>}
      </td>
      <td className="px-3 py-3 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?.nama_sales?(
          <div className="flex flex-col gap-0.5">
            <span className="text-[12px] font-bold text-slate-800">{kg.nama_sales}</span>
            {kg.sales_division&&<span className="text-[11px] text-purple-500 font-semibold">{kg.sales_division}</span>}
          </div>
        ):<span className="text-gray-400 text-xs">—</span>}
      </td>
      <td className="px-3 py-3 align-middle" style={{borderRight:'1px solid #cbd5e1'}}>
        {kg?.keterangan?<span className="text-[13px] text-slate-600 leading-snug">{kg.keterangan}</span>:<span className="text-gray-400 text-xs">—</span>}
      </td>
      {kgIdx===0&&(
        <td className="px-3 py-3 align-middle" rowSpan={kgToShow.length} style={{borderRight:'1px solid #cbd5e1',verticalAlign:'middle'}}>
          {(()=>{
            const lastEdited = (kgToShow as any[])
              .filter(k => k != null && !!(k as KegiatanEntry).edited_by_name)
              .sort((a, b) =>new Date(b.updated_at||b.created_at||0).getTime()-new Date(a.updated_at||a.created_at||0).getTime())[0] as KegiatanEntry|undefined;
            return lastEdited
              ?<div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1">
                  <span className="text-[10px]"><Ikon nama="✏" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                  <span className="text-[11px] font-semibold text-slate-600 leading-tight">{lastEdited.edited_by_name}</span>
                </div>
                {lastEdited.updated_at&&<span className="text-[10px] text-slate-500 leading-tight">{new Date(lastEdited.updated_at).toLocaleDateString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>}
              </div>
              :<span className="text-gray-400 text-xs">—</span>;
          })()}
        </td>
      )}
      {kgIdx===0&&(
        <td className="px-1 py-3 align-middle text-center" rowSpan={kgToShow.length} style={{verticalAlign:'middle'}}>
          <ActionGroup>
            {!isVirtual&&<ViewIconBtn onClick={()=>setViewDetail(row)} />}
            {bolehIsi&&<EditIconBtn onClick={()=>isVirtual?handleFillVirtual(row):setFillDetail(row)} />}
            {!isVirtual&&isAdmin&&<DeleteIconBtn onClick={()=>handleDeleteRow(row)} />}
          </ActionGroup>
          {isAdmin&&(
            <button aria-label={isHoliday?'Batalkan libur':'Tandai sebagai hari libur'}
              onClick={()=>toggleHoliday(row.day_date)}
              className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md transition-all mx-auto"
              style={isHoliday
                ?{background:'#fef2f2',color:'#dc2626',border:'1px solid #fca5a5'}
                :{background:'#f8fafc',color:'#64748b',border:'1px solid #e2e8f0'}}
              title={isHoliday?'Batalkan libur':'Tandai sebagai hari libur'}
            >
              {isHoliday?'✕ Batal':'🎌 Libur'}
            </button>
          )}
        </td>
      )}
    </tr>
  );
}
