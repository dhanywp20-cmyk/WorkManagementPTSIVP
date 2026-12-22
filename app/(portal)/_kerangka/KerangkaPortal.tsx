'use client';
import React from 'react';
import { setDbToken } from '@/lib/supabase';
import { setSession } from '@/lib/auth/sesi';
import { hasFullAccess } from '@/lib/constants';
import { UserProfileModal, NotificationBar, AdminPanelModal } from '../dashboard/_components/Modals';
import GlobalSearch from '../dashboard/_components/GlobalSearch';
import PermissionAwareDashboard from '../dashboard/_components/widgets/PermissionAwareDashboard';
import OnboardingTour from '../dashboard/_components/OnboardingTour';
import { NavBawahMobile, IKON_AKUN } from '../dashboard/_components/NavBawahMobile';
import { LABEL_PENDEK, PINTASAN_REQUEST, bukaAkunMobile, type MenuNav } from '../dashboard/_components/nav-bawah';
import { AsistenPlatform } from '../dashboard/_components/AsistenPlatform';
import { LayarMasuk } from './LayarMasuk';
import { SapaanMasuk } from './SapaanMasuk';
import { SidebarPortal } from './SidebarPortal';
import { MENU_ICONS, IKON_BERANDA } from './daftar-menu';
import { latarDasbor, useMerekSiap, useNamaMenu } from '@/lib/merek/inti';
import { LogoMerek, FooterPlatform } from '@/components/shared';
import { Ikon } from '@/components/shared/Ikon';
import { PemuatPindahMenu } from '@/components/shared/LoadingScreen';
import { AnalyticsIframe } from './AnalyticsIframe';
import { GridMenuPortal } from './KartuMenuPortal';
import { BannerLisensi, PengalihSetup } from '@/components/shared/Lisensi';
import { useKerangkaPortal } from './useKerangkaPortal';

import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { STUDIO } from '@/lib/merek/tema-edisi';
import { JejakStudio, MerekSidebarStudio } from './KerangkaStudio';

export function KerangkaPortal({ children }: { children: React.ReactNode }) {
  const {
    loading, merek, isLoggedIn, setCurrentUser, autoNavigatedRef, masukKeDashboard, currentUser, setShowSidebar,
    pindahKe, handleNotifNavigate, showSidebar, setShowUserProfile, handleLogout, layarPenuh, berandaTersorot, visibleMenuItems,
    aktifUrl, isFullAccess, pendingRequests, handleMenuClick, isAdmin, pendingUsers, setAdminPanelTab, setShowAdminPanel,
    showAdminPanel, adminPanelTab, showUserProfile, dasborMuncul, tourVisible, modulAktif, asistenAtasan, setShowTour,
    canAccessKPI, learningMenuItems, projectMenuItems, internalMenuItems, showTour, setTourHighlightKey, setTourVisible, sidebarCollapsed,
    setSidebarCollapsed, tourHighlightKey, sedangPindah, namaTujuan, showDashboardPanel, openMenuByKey, setIsiEl, lisensi,
  } = useKerangkaPortal();
  const merekSiap = useMerekSiap();
  const namaKustom = useNamaMenu();

  if (loading || (!isLoggedIn && !merekSiap) || (WAJIB_LISENSI && isLoggedIn && !lisensi)) {
    return (
      <div className="flex items-center justify-center" style={{ background: 'var(--latar-halaman)', minHeight: '100dvh' }} aria-busy="true">
        <div className="flex flex-col items-center gap-5" style={{ animation: 'fadeIn 400ms ease 200ms both' }}>
          <LogoMerek ukuran="lg" />
          <div role="status" aria-label="Memuat" className="pemuat-bilah w-28" style={{ '--merek-utama': merek.warnaUtama } as React.CSSProperties} />
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <>
      <PengalihSetup />
      <LayarMasuk
        onMasuk={(data, token) => {
          setCurrentUser(data);
          setSession(data);
          setDbToken(token);
          autoNavigatedRef.current = true;
        }}
        onSelesai={masukKeDashboard}
      />
      </>
    );
  }

  const menuSorot = visibleMenuItems.find(m => m.items.some(it => aktifUrl(it.url.split('?')[0])));
  const judulModul = berandaTersorot ? 'Dashboard'
    : (menuSorot ? (namaKustom[menuSorot.key]?.judul || menuSorot.title) : '');
  const renderHeader = (_withBackBtn = false) => (
    <div className={`kepala-3d bg-white/80 backdrop-blur-md shadow-md shrink-0 ${showSidebar && showDashboardPanel ? 'max-md:hidden' : ''}`} style={{ borderBottom: '1px solid rgba(0,0,0,0.08)', position: 'relative', zIndex: 60 }}>
      <div className="w-full px-3 md:px-4 py-3 md:py-3.5">
        <div className="flex items-center justify-between gap-2 md:gap-4">
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <LogoMerek ukuran="sm" className="flex md:hidden" />
            <LogoMerek ukuran="md" className="hidden md:flex" />
            <div className="kepala-merek">
              <div className="flex items-center gap-1.5 md:gap-2.5">
                <h1 className="text-sm md:text-xl md:leading-7 font-bold text-slate-800 tracking-tight leading-tight">
                  <span className="hidden sm:inline">{merek.namaPlatform}</span>
                  <span className="sm:hidden">{merek.namaPlatformSingkat}</span>
                </h1>
                <span className="hidden sm:inline text-slate-400 font-light">|</span>
                <span className="hidden sm:inline text-xs md:text-sm font-bold tracking-wide" style={{ color: merek.warnaAksen }}>{merek.namaPortal}</span>
              </div>
              <p className="sm:hidden text-[10.5px] font-bold tracking-wide leading-tight mt-0.5" style={{ color: merek.warnaAksen }}>{merek.namaPortal}</p>
              <p className="text-slate-500 text-[11px] md:text-xs font-medium mt-0.5 hidden sm:block">{merek.namaPerusahaan}</p>
            </div>
          </div>
          {STUDIO && <JejakStudio portal={merek.namaPortal} judul={judulModul} />}

          <div className="flex-1" />

          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            {currentUser && (
              <GlobalSearch
                currentUser={currentUser}
                onNavigate={(url) => { setShowSidebar(true); pindahKe(url); }}
              />
            )}
            {currentUser && (
              <NotificationBar currentUser={currentUser} onNavigate={handleNotifNavigate} />
            )}
            {!showSidebar && (
              <div className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-xl border border-slate-200/80 bg-white/70 backdrop-blur-xs">
                <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                  style={{ background: 'linear-gradient(135deg, #fde68a, #f59e0b)', color: '#78350f' }}>
                  {currentUser?.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-slate-800">{currentUser?.full_name}</p>
                  <p className="text-[10px] font-bold tracking-widest uppercase text-amber-700">{currentUser?.role}</p>
                </div>
              </div>
            )}

            {currentUser && (
              <button type="button" onClick={bukaAkunMobile} aria-haspopup="dialog" aria-label={`Profil ${currentUser.full_name ?? ''}`}
                className="md:hidden w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                style={{ background: 'linear-gradient(135deg, #fde68a, #f59e0b)', color: '#78350f' }}>
                {currentUser.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
              </button>
            )}

            {!showSidebar && (
              <button onClick={() => setShowUserProfile(true)}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', color: '#065f46' }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(16,185,129,0.15)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(16,185,129,0.08)'; }}>
                <svg aria-hidden="true" focusable="false" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                User Profile
              </button>
            )}

            {!showSidebar && (
              <button onClick={handleLogout}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.22)', color: '#b91c1c' }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.13)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.07)'; }}>
                <svg aria-hidden="true" focusable="false" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

    </div>
  );

  const bukaDashboard = () => { setShowSidebar(true); pindahKe('/dashboard'); };
  const menuMobile: MenuNav[] = visibleMenuItems.filter(m => m.items.length).map(menu => {
    const it = menu.items[0];
    return {
      key: menu.key, label: menu.title, pendek: namaKustom[menu.key]?.judul || LABEL_PENDEK[menu.key],
      ikon: MENU_ICONS[menu.key] ?? <Ikon nama={menu.icon} ukuran="1em" className="inline-block align-[-0.12em]" />,
      aktif: showSidebar && !berandaTersorot && menu.items.some(x => aktifUrl(x.url)),
      badge: menu.key === 'reminder-schedule' && isFullAccess ? pendingRequests : 0,
      onPilih: () => handleMenuClick(it, menu.title),
    };
  });
  const pintasanMobile: MenuNav[] = PINTASAN_REQUEST.filter(p => menuMobile.some(m => m.key === p.key)).map(p => ({
    key: `__buat-${p.key}`, label: p.label, keterangan: p.keterangan, ikon: MENU_ICONS[p.key],
    onPilih: () => { setShowSidebar(true); pindahKe(p.url); },
  }));
  const renderNavBawah = () => (!layarPenuh && currentUser ? (
    <NavBawahMobile
      beranda={{ key: '__dashboard', label: 'Dashboard', ikon: IKON_BERANDA, aktif: showSidebar ? berandaTersorot : true, onPilih: bukaDashboard }}
      menu={menuMobile}
      pintasan={pintasanMobile}
      akun={[
        { key: '__profil', label: 'Profil Saya', ikon: IKON_AKUN.profil, onPilih: () => setShowUserProfile(true) },
        ...(isAdmin ? [{ key: '__admin', label: 'Admin Panel', ikon: IKON_AKUN.admin, badge: pendingUsers,
          onPilih: () => { setAdminPanelTab(pendingUsers > 0 ? 'userManagement' : 'settings'); setShowAdminPanel(true); } }] : []),
        { key: '__keluar', label: 'Keluar', ikon: IKON_AKUN.keluar, bahaya: true, onPilih: handleLogout },
      ]}
    />
  ) : null);

  const renderModals = () => (
    <>
      {showAdminPanel && <AdminPanelModal initialTab={adminPanelTab} onClose={() => setShowAdminPanel(false)} />}
      {showUserProfile && currentUser && <UserProfileModal currentUser={currentUser} onClose={() => setShowUserProfile(false)} />}
      {dasborMuncul && <SapaanMasuk mode="pamit" nama={((currentUser?.full_name as string | undefined) ?? '').trim().split(/\s+/)[0] ?? ''} />}
    </>
  );

  const isiUtama = (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
      <div className={`flex-1 min-h-0 overflow-hidden relative ${sedangPindah ? 'isi-sedang-pindah' : ''}`}
        style={{ ['--warna-pindah' as string]: merek.warnaAksen }}>
        {sedangPindah && <div aria-hidden="true" className="bilah-pindah-menu" />}
        {sedangPindah && <div className="panel-dasbor absolute inset-0 z-[58] overflow-hidden"><PemuatPindahMenu nama={namaTujuan} /></div>}
        {showDashboardPanel && currentUser ? (
          <div className="panel-dasbor w-full h-full overflow-hidden relative"
            style={latarDasbor(merek)}>
            <PermissionAwareDashboard currentUser={currentUser} openMenu={openMenuByKey} openUrl={handleNotifNavigate} menuCepat={menuMobile}
              onHubungkanTelegram={() => setShowUserProfile(true)} />
          </div>
        ) : (
          <div ref={setIsiEl} className={layarPenuh
            ? 'isi-portal fixed inset-0 z-300 bg-white overflow-auto'
            : 'isi-portal w-full h-full overflow-auto relative'}>
            <BannerLisensi s={lisensi} admin={hasFullAccess(currentUser)} />
            {children}
          </div>
        )}
      </div>
    </div>
  );

  const sidebar = (kepala?: React.ReactNode) => (
    <SidebarPortal
      sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed}
      tourVisible={tourVisible} tourHighlightKey={tourHighlightKey}
      visibleMenuItems={visibleMenuItems} showDashboardPanel={berandaTersorot} aktifUrl={aktifUrl}
      currentUser={currentUser} isAdmin={isAdmin} isFullAccess={isFullAccess}
      pendingUsers={pendingUsers} pendingRequests={pendingRequests}
      onMenu={handleMenuClick} onBeranda={() => pindahKe('/dashboard')}
      onProfil={() => setShowUserProfile(true)}
      onAdminPanel={() => { setAdminPanelTab(pendingUsers > 0 ? 'userManagement' : 'settings'); setShowAdminPanel(true); }}
      onKeluar={handleLogout}
      kepala={kepala}
    />
  );

  const turDanAsisten = currentUser && (
    <>
      <OnboardingTour
        currentUser={currentUser}
        visibleMenuKeys={visibleMenuItems.map(m => m.key)}
        forceShow={showTour}
        onDone={() => setShowTour(false)}
        onHighlightKey={setTourHighlightKey}
        onVisibleChange={setTourVisible}
      />
      {!tourVisible && (
        <AsistenPlatform modul={modulAktif} atasan={asistenAtasan} onMulaiTur={() => setShowTour(true)} />
      )}
    </>
  );

  if (!showSidebar) {
    return (
      <div className={`${dasborMuncul ? 'lc-dasbor-pudar' : ''} kerangka-bingkai ${STUDIO ? 'kerangka-studio' : ''} flex flex-col bg-cover bg-center bg-fixed`} style={{ ...latarDasbor(merek), height: '100dvh' }}>
        {renderModals()}
        {currentUser && !tourVisible && (
          <AsistenPlatform modul={modulAktif} atasan={asistenAtasan} onMulaiTur={() => setShowTour(true)} />
        )}
        {renderHeader()}

        <div className="flex-1 overflow-y-auto py-6 px-4 md:px-8">
          <div className="mx-auto space-y-8">
            {(
              <>
                {canAccessKPI && currentUser && (
                  <AnalyticsIframe />
                )}
                <GridMenuPortal learningMenuItems={learningMenuItems} projectMenuItems={projectMenuItems}
                  internalMenuItems={internalMenuItems} onMenuClick={handleMenuClick} />

              </>
            )}
          </div>
        </div>

        {renderNavBawah()}
        <FooterPlatform />

        <style>{`
          @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
          @keyframes dropIn { from { opacity: 0; transform: translateY(-8px) scale(0.97); } to { opacity: 1; transform: none; } }
        `}</style>
      </div>
    );
  }

  if (STUDIO) {
    return (
      <div className={`${dasborMuncul ? 'lc-dasbor-pudar' : ''} kerangka-bingkai kerangka-studio flex`} style={{ height: '100dvh' }}>
        {renderModals()}
        {turDanAsisten}
        {sidebar(<MerekSidebarStudio ringkas={sidebarCollapsed} />)}
        <div className="studio-kolom flex-1 min-w-0 flex flex-col">
          {renderHeader()}
          {isiUtama}
          {renderNavBawah()}
          <FooterPlatform />
        </div>
      </div>
    );
  }

  return (
    <div className={`${dasborMuncul ? 'lc-dasbor-pudar' : ''} kerangka-bingkai flex flex-col bg-cover bg-center bg-fixed`} style={{ ...latarDasbor(merek), height: '100dvh' }}>
      {renderModals()}

      {turDanAsisten}
      {renderHeader()}

      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {sidebar()}

        {isiUtama}
      </div>

      {renderNavBawah()}

      <FooterPlatform />

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        @keyframes dropIn { from { opacity: 0; transform: translateY(-8px) scale(0.97); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}
