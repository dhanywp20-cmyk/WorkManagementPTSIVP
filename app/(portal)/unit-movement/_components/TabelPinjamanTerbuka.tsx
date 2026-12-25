'use client';

import type { Dispatch, SetStateAction, JSX } from 'react';
import { Ikon } from '@/components/ui/Ikon';
import { ErrorState, ActionGroup, ViewIconBtn, EditIconBtn } from '@/components';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { splitTypeLines, fmtDate, type MovementLog, type User } from './shared';

interface TabelPinjamanTerbukaProps {
  openLoans: MovementLog[];
  isAdmin: boolean;
  fetchError: string | null;
  fetchLogs: () => Promise<void>;
  setViewLog: Dispatch<SetStateAction<MovementLog | null>>;
  bolehEditLog: (log: MovementLog) => boolean;
  setEditLog: Dispatch<SetStateAction<MovementLog | null | undefined>>;
  tombolKembali: (log: MovementLog) => JSX.Element | null;
  currentUser: User | null;
  handleMarkReturned: (log: MovementLog) => Promise<void>;
}

export function TabelPinjamanTerbuka({
  openLoans, isAdmin, fetchError, fetchLogs, setViewLog, bolehEditLog, setEditLog, tombolKembali, currentUser,
  handleMarkReturned,
}: TabelPinjamanTerbukaProps) {
  return (
    <div className="rounded-2xl overflow-hidden animate-slide-up" style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(239,68,68,0.3)',boxShadow:'0 4px 16px rgba(239,68,68,0.12)'}}>
      <div className="flex items-center gap-3 px-5 py-3" style={{background:'rgba(239,68,68,0.07)',borderBottom:'1px solid rgba(239,68,68,0.15)'}}>
        <span className="text-base select-none animate-pulse"><Ikon nama="⚠" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
        <span className="font-bold text-sm text-red-700 flex-1">
          Open Loan - {openLoans.length} barang belum dikembalikan (lewat tanggal)
        </span>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">{openLoans.length}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{minWidth:700}}>
          <thead>
            <tr style={{background:'#fef2f2',borderBottom:'1px solid #fecaca'}}>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Project</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Nama PTS</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Type Barang</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Serial Number</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Tgl Keluar</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Jatuh Tempo</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-600">Kondisi</th>
              {isAdmin && <th className="px-4 py-2.5 text-center text-[11px] font-bold uppercase tracking-widest text-red-600">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {fetchError ? (
              <tr><td colSpan={8} className="py-2"><ErrorState message={fetchError} onRetry={fetchLogs} /></td></tr>
            ) : openLoans.map((loan, _idx)=>{
              const daysLate = Math.max(0, Math.round((new Date().getTime() - new Date(loan.expected_return_date!).getTime())/(24*60*60*1000)));
              const typeLines = splitTypeLines(loan.type_barang);
              return (
                <tr key={loan.id} className="hover:bg-red-50/40 transition-colors" style={{borderBottom:'1px solid #e5e7eb'}}>
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-800">{loan.project_name||'-'}</td>
                  <td className="px-4 py-2.5">
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg">{loan.nama_pts||'-'}</span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-700">{typeLines.join(', ')||'-'}</td>
                  <td className="px-4 py-2.5 text-[11px] font-mono text-gray-500">{loan.serial_number||'-'}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">{fmtDate(loan.tanggal)}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-red-700 whitespace-nowrap">{fmtDate(loan.expected_return_date!)}</span>
                      {daysLate > 0 && (
                        <span className="text-[11px] font-black px-1.5 py-0.5 rounded-sm bg-red-100 text-red-700 whitespace-nowrap">+{daysLate}h</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {loan.kondisi_barang
                      ? <span className={`text-[11px] font-bold px-2 py-0.5 rounded-sm whitespace-nowrap`}
                          style={loan.kondisi_barang==='Baik'
                            ? {background:'#d1fae5',color:'#065f46'}
                            : loan.kondisi_barang==='Perlu Service'
                            ? {background:'#fef3c7',color:'#92400e'}
                            : {background:'#fee2e2',color:'#991b1b'}}>
                          {loan.kondisi_barang==='Baik'?'✅':loan.kondisi_barang==='Perlu Service'?'⚠️':'❌'} {loan.kondisi_barang}
                        </span>
                      : <span className="text-[11px] text-gray-400">—</span>}
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-2.5 text-center">
                      <ActionGroup>
                        <ViewIconBtn onClick={()=>setViewLog(loan)} label="Lihat" />
                        {bolehEditLog(loan) && <EditIconBtn onClick={()=>setEditLog(loan)} />}
                        {tombolKembali(loan)}
                        {!isPimpinan(currentUser) && (
                          <button onClick={()=>handleMarkReturned(loan)} title="Tandai barang sudah kembali"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white transition-all hover:opacity-90"
                            style={{background:'linear-gradient(135deg,#10b981,#059669)'}}><Ikon nama="✅" ukuran="1em" className="inline-block align-[-0.12em]" /></button>
                        )}
                      </ActionGroup>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
