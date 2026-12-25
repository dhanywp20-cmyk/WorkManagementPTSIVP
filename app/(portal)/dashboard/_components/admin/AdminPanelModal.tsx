'use client';
import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AturanPerbandinganInline } from './AturanPerbandinganInline';

import { AdminPanelModalProps } from '../shared';
import { KodeAcaraInline } from '../akun/KodeAcaraInline';
import { DaftarPilihanInline } from './DaftarPilihanInline';
import { ModalPortal } from '@/components';
import { AccountSettingsInline } from '../akun/AccountSettingsInline';
import { UserManagementInline } from '../pengguna/KelolaPenggunaInline';
import { BrandPicSettingInline } from './BrandPicSetting';
import { MerekSettingInline } from '../merek/MerekSettingInline';
import { NamaMenuInline } from './NamaMenuInline';
import { WidgetDasborInline } from './WidgetDasborInline';
import { KelompokSettingInline } from './KelompokSettingInline';
import { KartuSuaraNotif } from '../integrasi/KartuSuaraNotif';
import { IntegrasiInline } from '../integrasi/IntegrasiInline';
import { AplikasiAndroidInline } from './AplikasiAndroidInline';
import { KesehatanInline } from './KesehatanInline';
import { KeamananInline } from './KeamananInline';
import { LisensiInline } from './LisensiInline';
import { BriefingPagiKartu } from './BriefingPagiKartu';
import { Ikon } from '@/components/ui/Ikon';
import { KpiRosterInline } from './KpiRosterInline';
import { type Bagian, GRUP_NAV, KETERANGAN_BAGIAN, NAV_ADMIN, tabTersedia } from './bagian-admin';


export function AdminPanelModal({ initialTab, onClose }: AdminPanelModalProps) {
  const [activeSection, setActiveSection] = useState<Bagian>(tabTersedia(initialTab) ? initialTab : 'settings');

  const activeNav = NAV_ADMIN.find(n => n.key === activeSection)!;
  const pratinjau = activeSection === 'widgetDasbor';
  const bagianSebelum = useRef<typeof activeSection>(initialTab);
  useEffect(() => { if (activeSection !== 'widgetDasbor') bagianSebelum.current = activeSection; }, [activeSection]);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => { if (pratinjau && pathname !== '/dashboard') router.push('/dashboard'); }, [pratinjau, pathname, router]);

  return (
  <ModalPortal>
    <div role="dialog" aria-modal={!pratinjau} aria-label="Admin Panel" style={pratinjau ? undefined : { background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
      className={pratinjau ? 'fixed inset-0 z-1000 flex justify-start pointer-events-none' : 'fixed inset-0 z-1000 flex items-center justify-center pt-16 px-4 pb-4'}>
      <div className={pratinjau
        ? 'pointer-events-auto bg-white shadow-modal w-full sm:w-[400px] h-full flex flex-col overflow-hidden border-r border-slate-200'
        : 'bg-white rounded-kartu shadow-modal w-full max-w-7xl h-[90vh] flex flex-col sm:flex-row overflow-hidden border border-slate-200'}>

        <div className={`${pratinjau ? 'hidden' : 'flex'} w-full sm:w-56 shrink-0 flex-col border-b sm:border-b-0 sm:border-r border-slate-100`} style={{ background: 'linear-gradient(160deg, #1e293b 0%, #0f172a 100%)' }}>
          <div className="px-4 sm:px-5 py-3 sm:py-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <svg aria-hidden="true" focusable="false" className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-white font-bold text-sm leading-tight">Admin Panel</p>
                <p className="text-white/40 text-[11px] hidden sm:block">Superadmin Settings</p>
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="Bagian Admin Panel"
            className="flex-1 p-2 sm:p-3 flex flex-row overflow-x-auto sm:flex-col gap-1 sm:gap-0.5 sm:overflow-y-auto">
            {GRUP_NAV.map((grup, gi) => {
              const items = NAV_ADMIN.filter(n => n.group === grup.key && tabTersedia(n.key));
              if (items.length === 0) return null;
              return (
                <div key={grup.key} className={`flex flex-row sm:flex-col shrink-0 sm:shrink gap-1 sm:gap-0.5 ${gi > 0 ? 'sm:mt-4 pl-2 sm:pl-0 ml-1 sm:ml-0 border-l sm:border-l-0 border-white/10' : ''}`}>
                  <p className="hidden sm:block px-3 pt-1 pb-1.5 text-[11px] font-bold tracking-widest uppercase text-white/30">
                    {grup.label}
                  </p>
                  {items.map(item => {
                    const isActive = activeSection === item.key;
                    return (
                      <button key={item.key} type="button" role="tab" aria-selected={isActive} onClick={() => setActiveSection(item.key)}
                        className="shrink-0 sm:w-full flex items-center gap-2 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-left transition-all text-xs sm:text-sm font-semibold whitespace-nowrap"
                        style={isActive
                          ? { background: item.activeBg, border: `1px solid ${item.activeBorder}`, color: item.activeText }
                          : { background: 'transparent', border: '1px solid transparent', color: 'rgba(255,255,255,0.55)' }}
                        onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
                        onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
                        <span className={isActive ? '' : 'opacity-60'}><Ikon nama={item.icon} ukuran={15} /></span>
                        <span className="sm:truncate">{item.label}</span>
                        {isActive && <div className="hidden sm:block ml-auto w-1.5 h-1.5 rounded-full shrink-0" style={{ background: item.color }} />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 flex items-center gap-2 sm:gap-3 shrink-0"
            style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)' }}>
            {pratinjau && (
              <button type="button" aria-label="Kembali ke menu Admin Panel" title="Kembali ke menu Admin Panel" onClick={() => setActiveSection(bagianSebelum.current)}
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-slate-600 hover:bg-slate-200/70 transition-colors">
                <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
            )}
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: activeNav.activeBg, border: `1px solid ${activeNav.activeBorder}`, color: activeNav.activeText }}>
              <Ikon nama={activeNav.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-slate-800 text-sm sm:text-base sm:leading-6 leading-tight">{activeNav.label}</h2>
              <p className={`text-slate-500 text-[11px] sm:text-xs ${pratinjau ? 'block' : 'hidden sm:block'}`}>
                {KETERANGAN_BAGIAN[activeSection]}
              </p>
            </div>
            <button aria-label="Tutup" onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all text-slate-500 hover:text-slate-700"
              style={{ background: 'rgba(0,0,0,0.05)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#dc2626'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = ''; }}
              title="Tutup">
              <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {activeSection === 'settings' && <AccountSettingsInline />}
            {activeSection === 'userManagement' && <UserManagementInline />}
            {activeSection === 'kodeAcara' && <KodeAcaraInline />}
            {activeSection === 'picBrand' && <BrandPicSettingInline />}
            {activeSection === 'daftarPilihan' && <DaftarPilihanInline />}
            {activeSection === 'kpiRoster' && <KpiRosterInline />}
            {activeSection === 'merek' && <MerekSettingInline />}
            {activeSection === 'namaMenu' && <NamaMenuInline />}
            {activeSection === 'widgetDasbor' && <WidgetDasborInline />}
            {activeSection === 'kelompok' && (
              <><div className="px-4 pt-4"><KartuSuaraNotif /></div><KelompokSettingInline /></>
            )}
            {activeSection === 'integrasi' && (
              <div className="p-4"><BriefingPagiKartu /><IntegrasiInline /></div>
            )}
            {activeSection === 'android' && <AplikasiAndroidInline />}
            {activeSection === 'kesehatan' && <KesehatanInline />}
            {activeSection === 'keamanan' && <KeamananInline />}
            {activeSection === 'lisensi' && <LisensiInline />}
            {activeSection === 'perbandingan' && <AturanPerbandinganInline />}
          </div>
        </div>
      </div>
    </div>
  </ModalPortal>
  );
}
