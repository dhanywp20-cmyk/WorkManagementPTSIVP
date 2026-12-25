'use client';

import { Ikon } from '@/components/ui/Ikon';
import { TabBtn } from './TabBtn';
import type { AuditRow, Tab, User } from './tipe';

interface KepalaAnalyticsProps {
  setTab: (t: Tab) => void;
  greeting: () => 'Selamat Pagi' | 'Selamat Siang' | 'Selamat Sore' | 'Selamat Malam';
  user: User;
  totalAlerts: number;
  loadStats: () => Promise<void>;
  tab: Tab;
  auditRows: AuditRow[];
  lihatPemakaian: boolean;
}

export function KepalaAnalytics({ setTab, greeting, user, totalAlerts, loadStats, tab, auditRows, lihatPemakaian }: KepalaAnalyticsProps) {
  return (
    <header className="shrink-0 z-50"
      style={{background:'#ffffff',borderBottom:'1px solid #e2e8f0',boxShadow:'inset 0 2px 0 #d97706'}}>
      <div className="max-w-[1600px] mx-auto px-6 py-3.5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button
            className="flex items-center gap-3 text-left"
            onClick={() => setTab('kpi')}
            title="Kembali ke Dashboard Analytics"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{background:'#d9770614',color:'#b45309',border:'1px solid #d9770626'}}>
              <Ikon nama="📊" ukuran={18} />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-tight" style={{color:'#0f172a'}}>Analytics Platform</h1>
              <p className="text-[11px] text-slate-500 font-medium">Work Management PTS · {greeting()}, {user.full_name}</p>
            </div>
          </button>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {totalAlerts > 0
              ? <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{background:'#fee2e2',border:'1px solid #fca5a5'}}>
                  <span className="text-base animate-pulse select-none"><Ikon nama="⚠" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                  <div>
                    <p className="text-sm font-black text-red-700">{totalAlerts} item perlu perhatian</p>
                    <p className="text-xs text-red-600">Lihat Command Center</p>
                  </div>
                </div>
              : <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{background:'#d1fae5',border:'1px solid #6ee7b7'}}>
                  <span className="text-base select-none"><Ikon nama="✅" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                  <p className="text-sm font-bold text-emerald-700">Platform berjalan baik</p>
                </div>
            }
            <button aria-label="Muat ulang" onClick={loadStats} className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110" style={{background:'rgba(0,0,0,0.05)',border:'1px solid rgba(0,0,0,0.08)'}}>
              <svg aria-hidden="true" focusable="false" className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
            </button>
          </div>
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap" style={{ scrollbarWidth: "none" }}>
          <TabBtn label="Analytics"      icon="📊" active={tab==='kpi'}     onClick={() => setTab('kpi')} />
          <TabBtn label="Command Center" icon="🏠" active={tab==='command'} onClick={() => setTab('command')} badge={totalAlerts || undefined} />
          <TabBtn label="Audit Log"      icon="📋" active={tab==='audit'}   onClick={() => setTab('audit')} badge={auditRows.length > 0 ? auditRows.length : undefined} />
          {lihatPemakaian && <TabBtn label="Pemakaian" icon="👥" active={tab==='pemakaian'} onClick={() => setTab('pemakaian')} />}
        </div>
      </div>
    </header>
  );
}
