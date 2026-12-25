'use client';

import type { CSSProperties, Dispatch, SetStateAction, JSX } from 'react';
import { ErrorState, ActionGroup, ViewIconBtn, EditIconBtn, DeleteIconBtn } from '@/components';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { Ikon } from '@/components/ui/Ikon';
import type { HasilPaginasi } from '@/components/index';
import { splitTypeLines, fmtDate, type MovementLog } from './shared';

interface TabelLogProps {
  fetchError: string | null;
  fetchLogs: () => Promise<void>;
  loading: boolean;
  filteredLogs: MovementLog[];
  hal: HasilPaginasi<MovementLog>;
  setViewLog: Dispatch<SetStateAction<MovementLog | null>>;
  bolehEditLog: (log: MovementLog) => boolean;
  setEditLog: Dispatch<SetStateAction<MovementLog | null | undefined>>;
  tombolKembali: (log: MovementLog) => JSX.Element | null;
  isAdmin: boolean;
  setDeleteConfirm: Dispatch<SetStateAction<MovementLog | null>>;
}

export function TabelLog({
  fetchError, fetchLogs, loading, filteredLogs, hal, setViewLog, bolehEditLog, setEditLog, tombolKembali, isAdmin,
  setDeleteConfirm,
}: TabelLogProps) {
  return (
    <div className="hidden md:block overflow-x-auto animate-zoom-in bg-slate-100/60 px-3 pb-2">
      <table className="w-full text-sm tabel-kartu" style={{minWidth:1100}}>
        <thead>
          <tr style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0'}}>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 w-10">No</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 whitespace-nowrap w-24">Tanggal</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 w-32">Nama Penerima</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 w-32">Nama Pengirim</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 w-36">Project</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 whitespace-nowrap w-24">Status</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 whitespace-nowrap w-28">Event</th>
            <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500" style={{minWidth:300}}>Type &amp; SN</th>
            <th className="px-3 py-3 text-center text-[11px] font-bold uppercase tracking-widest text-gray-500 w-36">Action</th>
          </tr>
        </thead>
        <tbody>
          {fetchError ? (
            <tr><td colSpan={9} className="py-2"><ErrorState message={fetchError} onRetry={fetchLogs} /></td></tr>
          ) : loading ? (
            <tr><td colSpan={9}><InlineSpinner /></td></tr>
          ) : filteredLogs.length===0 ? (
            <tr><td colSpan={9} className="py-16 text-center">
              <div className="flex flex-col items-center gap-2">
                <span className="text-4xl"><Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                <p className="font-semibold text-gray-600 text-sm">Belum ada data movement log</p>
                <p className="text-xs text-gray-500">Coba ubah filter atau tambahkan log baru</p>
              </div>
            </td></tr>
          ) : hal.potongan.map((log,idx)=>{
            const isMasuk   = log.status_barang==='Masuk';
            const typeLines = splitTypeLines(log.type_barang);
            return (
              <tr key={log.id} className="stagger-item" style={{ '--aksen-baris': '#fbbf24', '--bg-baris-sorot': '#fffbeb' } as CSSProperties}>
                <td className="px-3 py-3 text-xs font-bold text-gray-500">{hal.mulai + idx + 1}</td>
                <td className="px-3 py-3 text-xs text-gray-600 whitespace-nowrap">{fmtDate(log.tanggal)}</td>
                <td className="px-3 py-3">
                  {isMasuk
                    ? <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg whitespace-nowrap">{log.nama_pts||'-'}</span>
                    : <span className="text-xs text-gray-600">{log.nama_luar||'-'}</span>}
                </td>
                <td className="px-3 py-3">
                  {!isMasuk
                    ? <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg whitespace-nowrap">{log.nama_pts||'-'}</span>
                    : <span className="text-xs text-gray-600">{log.nama_luar||'-'}</span>}
                </td>
                <td className="px-3 py-3">
                  <span className="text-xs font-semibold text-gray-800 leading-snug">{log.project_name||'-'}</span>
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap"
                    style={isMasuk?{background:'#d1fae5',color:'#065f46'}:{background:'#fee2e2',color:'#991b1b'}}>
                    {isMasuk?'📥':'📤'} {log.status_barang}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-100 whitespace-nowrap">
                    {log.event||'-'}
                  </span>
                </td>
                <td className="px-3 py-3" style={{minWidth:300}}>
                  {typeLines.length>0 ? (
                    <div className="space-y-0.5">
                      {typeLines.map((line,li)=>(
                        <p key={li} className="text-xs text-gray-800 leading-snug">{line}</p>
                      ))}
                    </div>
                  ) : <span className="text-xs text-gray-500">-</span>}
                  {log.serial_number&&(
                    <p className="text-[11px] text-gray-500 font-mono mt-1">SN: {log.serial_number}</p>
                  )}
                </td>
                <td className="px-1 py-3 text-center">
                  <ActionGroup>
                    <ViewIconBtn onClick={()=>setViewLog(log)} label="Lihat" />
                    {bolehEditLog(log) && <EditIconBtn onClick={()=>setEditLog(log)} />}
                    {tombolKembali(log)}
                    {isAdmin && <DeleteIconBtn onClick={()=>setDeleteConfirm(log)} />}
                  </ActionGroup>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
