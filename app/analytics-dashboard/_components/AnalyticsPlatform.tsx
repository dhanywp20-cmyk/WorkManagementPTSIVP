'use client';

import { type ComponentProps } from 'react';
import DashboardKPI from '@/app/(portal)/kpi-team/_components/dasbor/DashboardKPI';
import type { PenggunaPortal as DashUser } from '@/lib/pengguna/tipe';
import { FooterPlatform } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { PanelPemakaian } from './PanelPemakaian';
import { useAnalyticsPlatform } from './useAnalyticsPlatform';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import type { Tab } from './tipe';
import type { User } from './tipe';
import { TabBtn } from './TabBtn';
import { KepalaAnalytics } from './KepalaAnalytics';
import { TabCommand } from './TabCommand';
import { TabAudit } from './TabAudit';

export function AnalyticsPlatform({
  embedded = false, injectedUser, controlledTab, onTabChange, onCounts, renderIsiKpi,
}: {
  embedded?: boolean; injectedUser?: User;
  controlledTab?: Tab; onTabChange?: (tab: Tab) => void;
  onCounts?: (counts: { totalAlerts: number; auditCount: number }) => void; renderIsiKpi?: ComponentProps<typeof DashboardKPI>['renderIsi'];
} = {}) {
  const {
    auth, user, tab, setTab, totalAlerts, auditRows, lihatPemakaian, loadStats,
    loadAudit, greeting, loading, stats, fmtD, rel, auditSearch, setAuditSearch,
    setAuditPage, auditModule, setAuditModule, AUDIT_MODULES, auditAction, setAuditAction, AUDIT_ACTIONS, auditLoading,
    auditFiltered, auditPaged, fmtDT, auditTotalPages, auditPage, diLuarBingkai,
  } = useAnalyticsPlatform({ injectedUser, controlledTab, onTabChange, onCounts });

  if (auth === 'denied') return (
    <div className="flex items-center justify-center h-screen" style={{background: 'var(--latar-halaman)',backgroundSize:'cover'}}>
      <div className="bg-white rounded-2xl p-8 text-center shadow-xl">
        <div className="text-5xl mb-3"><Ikon nama="🔒" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
        <p className="font-bold text-gray-800">Akses Ditolak</p>
      </div>
    </div>
  );

  if (auth === 'checking' || !user) return (
    <div className="relative h-screen"><LoadingScreen message="Memuat Analytics…" /></div>
  );

  return (
    <div className={embedded ? 'flex flex-col w-full' : 'flex flex-col bg-cover bg-center bg-fixed'}
      style={embedded ? undefined : { height: '100dvh', background: 'var(--latar-halaman)' }}>

      {embedded && controlledTab === undefined && (
        <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap mb-3 p-2 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', boxShadow: '0 2px 12px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <TabBtn label="Analytics"      icon="📊" active={tab==='kpi'}     onClick={() => setTab('kpi')} />
          <TabBtn label="Command Center" icon="🏠" active={tab==='command'} onClick={() => setTab('command')} badge={totalAlerts || undefined} />
          <TabBtn label="Audit Log"      icon="📋" active={tab==='audit'}   onClick={() => setTab('audit')} badge={auditRows.length > 0 ? auditRows.length : undefined} />
          {lihatPemakaian && <TabBtn label="Pemakaian" icon="👥" active={tab==='pemakaian'} onClick={() => setTab('pemakaian')} />}
          <button aria-label="Refresh" onClick={() => { loadStats(); if (tab === 'audit') loadAudit(); }} title="Refresh"
            className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
            style={{ background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.08)' }}>
            <svg aria-hidden="true" focusable="false" className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </button>
        </div>
      )}

      {!embedded && (
      <KepalaAnalytics
        setTab={setTab} greeting={greeting} user={user} totalAlerts={totalAlerts} loadStats={loadStats} tab={tab}
        auditRows={auditRows} lihatPemakaian={lihatPemakaian}
      />
      )}

      <div className={embedded ? 'space-y-4' : 'flex-1 overflow-y-auto px-4 pt-4 pb-8 space-y-4'}>

        {tab === 'kpi' && (
          <DashboardKPI currentUser={user as unknown as DashUser} renderIsi={renderIsiKpi} />
        )}

        {tab === 'command' && (
          <TabCommand loading={loading} stats={stats} fmtD={fmtD} user={user} rel={rel} />
        )}

        {tab === 'pemakaian' && lihatPemakaian && <PanelPemakaian />}

        {tab === 'audit' && (
          <TabAudit
            auditSearch={auditSearch} setAuditSearch={setAuditSearch} setAuditPage={setAuditPage}
            auditModule={auditModule} setAuditModule={setAuditModule} AUDIT_MODULES={AUDIT_MODULES}
            auditAction={auditAction} setAuditAction={setAuditAction} AUDIT_ACTIONS={AUDIT_ACTIONS}
            loadAudit={loadAudit} auditLoading={auditLoading} auditFiltered={auditFiltered} auditPaged={auditPaged}
            fmtDT={fmtDT} auditTotalPages={auditTotalPages} auditPage={auditPage}
          />
        )}

      </div>
      {!embedded && diLuarBingkai && <FooterPlatform />}
    </div>
  );
}
