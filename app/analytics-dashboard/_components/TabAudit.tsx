'use client';

import type { Dispatch, SetStateAction } from 'react';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { Ikon } from '@/components/ui/Ikon';
import { ACTION_STYLE, MODULE_ICON } from './PanelAnalitik';
import type { AuditRow } from './tipe';

interface TabAuditProps {
  auditSearch: string;
  setAuditSearch: Dispatch<SetStateAction<string>>;
  setAuditPage: Dispatch<SetStateAction<number>>;
  auditModule: string;
  setAuditModule: Dispatch<SetStateAction<string>>;
  AUDIT_MODULES: string[];
  auditAction: string;
  setAuditAction: Dispatch<SetStateAction<string>>;
  AUDIT_ACTIONS: string[];
  loadAudit: () => Promise<void>;
  auditLoading: boolean;
  auditFiltered: AuditRow[];
  auditPaged: AuditRow[];
  fmtDT: (d: string) => string;
  auditTotalPages: number;
  auditPage: number;
}

export function TabAudit({
  auditSearch, setAuditSearch, setAuditPage, auditModule, setAuditModule, AUDIT_MODULES, auditAction, setAuditAction,
  AUDIT_ACTIONS, loadAudit, auditLoading, auditFiltered, auditPaged, fmtDT, auditTotalPages, auditPage,
}: TabAuditProps) {
  return (
    <div className="rounded-2xl overflow-hidden"
      style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(0,0,0,0.07)',boxShadow:'0 2px 12px rgba(0,0,0,0.06)'}}>
      <div className="flex flex-wrap items-center gap-2 px-5 py-4 border-b border-gray-100">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-1">Audit Trail</span>
        <input className="px-3 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 focus:bg-white w-44"
          placeholder="User / Target / Aksi / Catatan..." value={auditSearch}
          onChange={e => { setAuditSearch(e.target.value); setAuditPage(0); }} />
        <select aria-label="Filter modul" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={auditModule} onChange={e => { setAuditModule(e.target.value); setAuditPage(0); }}>
          {AUDIT_MODULES.map(m => <option key={m} value={m}>{m === 'All' ? 'Semua Modul' : m}</option>)}
        </select>
        <select aria-label="Filter aksi" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={auditAction} onChange={e => { setAuditAction(e.target.value); setAuditPage(0); }}>
          {AUDIT_ACTIONS.map(a => <option key={a} value={a}>{a === 'All' ? 'Semua Aksi' : a}</option>)}
        </select>
        <button onClick={loadAudit} disabled={auditLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-60 bg-white">
          <svg aria-hidden="true" focusable="false" className={`w-3.5 h-3.5 ${auditLoading?'animate-spin':''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Refresh
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[11px] text-gray-500">{auditFiltered.length} log</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded-sm" style={{background:'#ede9fe',color:'#5b21b6',border:'1px solid #c4b5fd'}}>audit_trail</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded-sm" style={{background:'#dbeafe',color:'#1e40af',border:'1px solid #93c5fd'}}>activity_logs</span>
        </div>
      </div>

      {auditLoading
        ? <InlineSpinner />
        : auditPaged.length === 0
        ? <div className="flex flex-col items-center py-16 gap-2">
            <span className="text-4xl"><Ikon nama="📋" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <p className="text-sm text-gray-500 font-medium">Belum ada audit log</p>
            <p className="text-xs text-gray-500">Log muncul setelah ada aksi di platform</p>
          </div>
        : <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{minWidth:750}}>
              <thead>
                <tr style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0'}}>
                  {['Waktu','User','Aksi','Modul','Target','Perubahan','Catatan','Sumber'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {auditPaged.map((a, idx) => {
                  const as = ACTION_STYLE[a.action] ?? { bg:'#f1f5f9', color:'#475569', border:'#cbd5e1' };
                  const isLegacy = a.source === 'activity_logs';
                  return (
                    <tr key={`${a.source}-${a.id}`} className="hover:bg-amber-50/30 transition-colors"
                      style={{borderBottom:'1px solid #f1f5f9',background:idx%2===0?'white':'#fafafa'}}>
                      <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap tabular-nums">{fmtDT(a.created_at)}</td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs font-semibold text-gray-800">{a.user_name || '—'}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-block max-w-[140px] truncate align-middle text-[11px] font-black px-2 py-0.5 rounded-sm whitespace-nowrap"
                          title={a.action}
                          style={{background:as.bg,color:as.color,border:`1px solid ${as.border}`}}>
                          {a.action || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs text-gray-600 flex items-center gap-1">
                          <span>{MODULE_ICON[a.module] ?? '📁'}</span>
                          {a.module}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[160px]">
                        <span className="text-xs text-gray-700 truncate block" title={a.target_name ?? ''}>{a.target_name || '—'}</span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[180px]">
                        {(a.old_value || a.new_value)
                          ? <div className="flex items-center gap-1 flex-wrap">
                              {a.old_value && <span className="text-[11px] px-1.5 py-0.5 rounded-sm bg-red-50 text-red-600 border border-red-100 line-through">{a.old_value}</span>}
                              {a.old_value && a.new_value && <span className="text-[11px] text-gray-400">→</span>}
                              {a.new_value && <span className="text-[11px] px-1.5 py-0.5 rounded-sm bg-green-50 text-green-700 border border-green-100">{a.new_value}</span>}
                            </div>
                          : <span className="text-[11px] text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-2.5 min-w-[200px] max-w-[320px]">
                        <span className="text-[11px] text-gray-500 line-clamp-2 wrap-break-word" title={a.notes ?? ''}>{a.notes || '—'}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-[11px] px-1.5 py-0.5 rounded-sm whitespace-nowrap"
                          style={isLegacy
                            ? {background:'#dbeafe',color:'#1e40af',border:'1px solid #93c5fd'}
                            : {background:'#ede9fe',color:'#5b21b6',border:'1px solid #c4b5fd'}}>
                          {isLegacy ? 'activity' : 'audit'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
      }

      {auditTotalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
          <button onClick={() => setAuditPage(p => Math.max(0, p-1))} disabled={auditPage === 0}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40">← Prev</button>
          <span className="text-xs text-gray-500">
            Hal {auditPage+1} dari {auditTotalPages} · {auditFiltered.length} log
          </span>
          <button onClick={() => setAuditPage(p => Math.min(auditTotalPages-1, p+1))} disabled={auditPage >= auditTotalPages-1}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
}
