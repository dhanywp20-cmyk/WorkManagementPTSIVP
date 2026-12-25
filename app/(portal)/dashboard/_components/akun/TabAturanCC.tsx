'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { JABATAN_CONFIG, JabatanType, JABATAN_CC_RULES, User } from '../shared';
import { maskPhone } from './BantuAkun';

interface TabAturanCCProps {
  ccEligibleUsers: User[];
  userSupMaps: { id: string; user_id: string; supervisor_id: string; }[];
  selectedCCUserId: string;
  setSelectedCCUserId: Dispatch<SetStateAction<string>>;
  selectedUserObj: User | null | undefined;
  selectedJabatan: 'Staff' | 'Supervisor' | 'Manager' | 'Deputy General Manager' | 'General Manager' | 'Direktur' | undefined;
  autoSuggested: string[];
  setCcChecked: Dispatch<SetStateAction<Set<string>>>;
  potentialCCTargets: User[];
  ccChecked: Set<string>;
  handleSaveUserCC: () => Promise<void>;
  ccSaving: boolean;
}

export function TabAturanCC({
  ccEligibleUsers, userSupMaps, selectedCCUserId, setSelectedCCUserId, selectedUserObj, selectedJabatan,
  autoSuggested, setCcChecked, potentialCCTargets, ccChecked, handleSaveUserCC, ccSaving,
}: TabAturanCCProps) {
  return (
    <div className="flex flex-1 overflow-hidden min-h-0">
      <div className="w-56 border-r border-slate-200 flex flex-col shrink-0">
        <div className="px-4 py-2.5 bg-teal-50 border-b border-teal-100">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-widest">Pilih User</p>
          <p className="text-[10px] text-teal-700 mt-0.5">Centang siapa yang di-CC saat user ini buat aktivitas</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {ccEligibleUsers.length === 0 ? (
            <div className="p-4 text-center text-slate-500 text-xs py-10">
              <p className="text-3xl mb-2">🙅</p>
              <p>Belum ada user dengan jabatan ter-set</p>
              <p className="mt-1 text-[10px]">Set jabatan di Account Settings</p>
            </div>
          ) : ccEligibleUsers.map(u => {
            const cfg = u.jabatan ? JABATAN_CONFIG[u.jabatan as JabatanType] : null;
            const myMaps = userSupMaps.filter(m => m.user_id === u.id).length;
            const isSelected = selectedCCUserId === u.id;
            return (
              <button key={u.id} onClick={() => setSelectedCCUserId(u.id)}
                className={`w-full text-left px-3 py-3 border-b transition-all ${isSelected ? 'bg-teal-50 border-l-4 border-l-teal-500' : 'hover:bg-slate-50 border-l-4 border-l-transparent'}`}
                style={{ borderBottomColor: 'rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-1.5 mb-0.5">
                  {cfg && <span className="text-xs"><Ikon nama={cfg.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /></span>}
                  <p className={`text-sm font-bold truncate ${isSelected ? 'text-teal-700' : 'text-slate-700'}`}>{u.full_name}</p>
                </div>
                <p className="text-[10px] text-slate-500 truncate">{u.jabatan}{u.sales_division ? ` · ${u.sales_division}` : ''}</p>
                {myMaps > 0 && <span className="mt-1 inline-block bg-teal-100 text-teal-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{myMaps} CC ter-set</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {!selectedCCUserId ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12">
            <p className="text-5xl mb-3">👈</p>
            <p className="text-sm font-medium">Pilih user di sebelah kiri</p>
            <p className="text-xs mt-1">Lalu centang siapa yang di-CC saat user ini membuat ticket/form</p>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-teal-50 border-b border-teal-100 shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-teal-800">CC untuk: {selectedUserObj?.full_name}</p>
                  <p className="text-[11px] text-teal-700">{selectedJabatan} · {selectedUserObj?.sales_division}</p>
                </div>
                <button
                  onClick={() => { const s = new Set(autoSuggested); setCcChecked(s); }}
                  className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border transition-all hover:bg-teal-100"
                  style={{ background: 'rgba(13,148,136,0.08)', color: '#0d9488', borderColor: 'rgba(13,148,136,0.2)' }}>
                  <IkonTeks nama="✨" />Auto-pilih berdasarkan jabatan
                </button>
              </div>
              {selectedJabatan && JABATAN_CC_RULES[selectedJabatan as JabatanType] && (
                <div className="mt-2 p-2 rounded-lg text-[11px]" style={{ background: 'rgba(13,148,136,0.06)', border: '1px solid rgba(13,148,136,0.15)' }}>
                  <span className="font-bold text-teal-700">Rules jabatan {selectedJabatan}:</span>
                  <span className="text-teal-700 ml-1">
                    otomatis CC ke {JABATAN_CC_RULES[selectedJabatan as JabatanType].length > 0
                      ? JABATAN_CC_RULES[selectedJabatan as JabatanType].join(', ')
                      : '(tidak ada - level tertinggi)'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {potentialCCTargets.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <p className="text-3xl mb-2"><Ikon nama="🏆" ukuran="1em" className="inline-block align-[-0.12em]" /></p>
                  <p className="font-semibold text-sm">Tidak ada user dengan jabatan lebih tinggi</p>
                  <p className="text-xs mt-1">Ini adalah jabatan tertinggi yang tersedia</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {potentialCCTargets.map(u => {
                    const cfg = u.jabatan ? JABATAN_CONFIG[u.jabatan as JabatanType] : null;
                    const checked = ccChecked.has(u.id);
                    const isAutoSuggested = autoSuggested.includes(u.id);
                    return (
                      <button key={u.id} onClick={() => setCcChecked(prev => {
                        const n = new Set(prev); n.has(u.id) ? n.delete(u.id) : n.add(u.id); return n;
                      })}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${checked ? 'border-teal-400 bg-teal-50' : 'border-slate-200 bg-white hover:border-teal-200 hover:bg-teal-50/30'}`}>
                        <div className={`w-5 h-5 rounded-sm border-2 flex items-center justify-center shrink-0 transition-all ${checked ? 'border-teal-500 bg-teal-500' : 'border-slate-300 bg-white'}`}>
                          {checked && <svg aria-hidden="true" focusable="false" className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>}
                        </div>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: cfg?.bg ?? '#f1f5f9', border: `1.5px solid ${cfg?.border ?? '#e2e8f0'}` }}>
                          <span className="text-base">{cfg?.icon ?? '👤'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-bold text-sm" style={{ color: cfg?.color ?? '#374151' }}>{u.full_name}</p>
                            {isAutoSuggested && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200"><IkonTeks nama="⭐" />Disarankan</span>}
                          </div>
                          <p className="text-[11px] text-slate-500">{u.jabatan}{u.sales_division ? ` · ${u.sales_division}` : ''}</p>
                          {u.phone_number
                            ? <p className="text-[11px] text-emerald-700"><Ikon nama="📱" ukuran="1em" className="inline-block align-[-0.12em]" /> {maskPhone(u.phone_number)}</p>
                            : <p className="text-[11px] text-rose-600"><IkonTeks nama="⚠" />No WA - tidak akan di-CC</p>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 shrink-0 bg-slate-50/50 flex items-center gap-3">
              <div className="flex-1">
                <p className="text-[11px] text-slate-500">{ccChecked.size} orang dipilih untuk di-CC</p>
              </div>
              <button onClick={handleSaveUserCC} disabled={ccSaving}
                className="tombol-utama px-5 py-2.5 rounded-kontrol font-bold text-sm  transition-all disabled:opacity-50 hover:scale-[1.02]">
                {ccSaving ? '⏳ Menyimpan...' : '💾 Simpan CC'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
