'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { BUKA_AKUN_MOBILE, BUKA_MENU_MOBILE, bagiNav, jumlahLencana, sisipTengah, type MenuNav } from './nav-bawah';
import { EMAS, NAVY, NAV_LATAR, NAV_REDUP } from './tema-hp';
import { IkonGaya, NAMA_GAYA, useGaya } from '@/components/sistem/Tema';
import { IkonNav, UbinMenu, warnaModul } from './UbinMenu';
import { LembarMobile } from './LembarMobile';

const IKON_DASHBOARD = (
  <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" strokeWidth={1.8} />
    <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" strokeWidth={1.8} /><rect x="3.5" y="15.5" width="7" height="5" rx="1.5" strokeWidth={1.8} />
  </svg>
);
const IKON_MENU = (
  <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
  </svg>
);
export const IKON_AKUN = {
  profil: (
    <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="4" strokeWidth={1.8} /><path strokeLinecap="round" strokeWidth={1.8} d="M4 21a8 8 0 0116 0" />
    </svg>
  ),
  admin: (
    <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M10.3 4.3c.4-1.7 3-1.7 3.4 0a1.7 1.7 0 002.6 1.1c1.5-.9 3.3.8 2.4 2.4a1.7 1.7 0 001 2.6c1.8.4 1.8 3 0 3.4a1.7 1.7 0 00-1 2.6c.9 1.5-.9 3.3-2.4 2.4a1.7 1.7 0 00-2.6 1c-.4 1.8-3 1.8-3.4 0a1.7 1.7 0 00-2.6-1c-1.5.9-3.3-.9-2.4-2.4a1.7 1.7 0 00-1-2.6c-1.8-.4-1.8-3 0-3.4a1.7 1.7 0 001-2.6c-.9-1.6.9-3.3 2.4-2.4a1.7 1.7 0 002.6-1.1z"
      />
      <circle cx="12" cy="12" r="3" strokeWidth={1.8} />
    </svg>
  ),
  keluar: (
    <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
};

type Lembar = 'menu' | 'akun' | 'pintasan' | null;
const PUSAT = '__pintasan';

function DaftarAkun({ isi, pilih }: { isi: MenuNav[]; pilih: (m: MenuNav) => void }) {
  return (
    <div className="flex flex-col">
      {isi.map(m => (
        <button key={m.key} type="button" onClick={() => pilih(m)}
          className="flex items-center gap-4 min-h-[52px] px-1 rounded-xl text-left active:bg-slate-100"
          style={{ color: m.bahaya ? '#b91c1c' : '#1e293b' }}>
          <IkonNav ikon={m.ikon} ukuran={22} />
          <span className={`flex-1 text-[15px] ${m.bahaya ? 'font-bold' : 'font-medium'}`}>{m.label}</span>
          {!!m.badge && m.badge > 0 && (
            <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-600 text-white text-[11px] font-black flex items-center justify-center">{m.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}

function TombolPintasan({ buka, onPilih }: { buka: boolean; onPilih: () => void }) {
  return (
    <button type="button" onClick={onPilih} aria-label="Pintasan Request" aria-haspopup="dialog" aria-expanded={buka}
      className="relative flex flex-col items-center justify-end pb-[9px] min-w-0 select-none [-webkit-tap-highlight-color:transparent]"
      style={{ color: buka ? '#ffffff' : NAV_REDUP }}>
      <span aria-hidden="true" className="tombol-pintasan absolute left-1/2 top-[-10px] w-[44px] h-[44px] -translate-x-1/2 rounded-full flex items-center justify-center transition-transform duration-200 active:scale-95"
        style={{ color: NAVY }}>
        <svg className="transition-transform duration-200" style={{ width: 20, height: 20, transform: buka ? 'rotate(45deg)' : undefined }}
          fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <span className={`text-[11px] leading-none tracking-[0.01em] ${buka ? 'font-bold' : 'font-medium'}`}>Request</span>
    </button>
  );
}

export function NavBawahMobile({ beranda, menu, akun, pintasan = [] }: {
  beranda: Omit<MenuNav, 'ikon'> & { ikon?: ReactNode };
  menu: MenuNav[];
  akun: MenuNav[];
  pintasan?: MenuNav[];
}) {
  const [matte, tukarGaya] = useGaya();
  const [lembar, setLembar] = useState<Lembar>(null);
  useEffect(() => {
    const bukaMenu = () => setLembar('menu');
    const bukaAkun = () => setLembar('akun');
    window.addEventListener(BUKA_MENU_MOBILE, bukaMenu);
    window.addEventListener(BUKA_AKUN_MOBILE, bukaAkun);
    return () => { window.removeEventListener(BUKA_MENU_MOBILE, bukaMenu); window.removeEventListener(BUKA_AKUN_MOBILE, bukaAkun); };
  }, []);

  const { tetap, semua } = bagiNav(menu);
  const lain = semua.filter(m => !tetap.includes(m));
  const [gayaIni, gayaLain] = matte ? [NAMA_GAYA.matte, NAMA_GAYA.glass] : [NAMA_GAYA.glass, NAMA_GAYA.matte];
  const tema: MenuNav = { key: '__tema', label: `Tampilan ${gayaIni} - ketuk untuk ${gayaLain}`, pendek: gayaIni, ikon: IkonGaya({ matte }), onPilih: tukarGaya };
  const iKeluar = akun.findIndex(a => a.key === '__keluar');
  const isiAkun = iKeluar < 0 ? [...akun, tema] : [...akun.slice(0, iKeluar), tema, ...akun.slice(iKeluar)];
  const pilih = (m: MenuNav) => { setLembar(null); m.onPilih(); };

  const biasa: MenuNav[] = [
    { ...beranda, pendek: 'Beranda', ikon: beranda.ikon ?? IKON_DASHBOARD },
    ...tetap,
    { key: '__menu', label: 'Semua menu', pendek: 'Menu', ikon: IKON_MENU, aktif: lain.some(m => m.aktif), badge: jumlahLencana(lain) + jumlahLencana(akun), onPilih: () => setLembar('menu') },
  ];
  const tombol = pintasan.length ? sisipTengah(biasa, { key: PUSAT, label: 'Pintasan Request', ikon: null, onPilih: () => setLembar('pintasan') }) : biasa;
  const aktifKah = (m: MenuNav) => (lembar ? m.key === `__${lembar}` : !!m.aktif);

  return (
    <>
      <nav aria-label="Menu utama" className="nav-bawah-3d md:hidden shrink-0 relative z-[30]"
        style={{ background: NAV_LATAR, paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="grid h-[60px]" style={{ gridTemplateColumns: `repeat(${tombol.length}, minmax(0, 1fr))` }}>
          {tombol.map(m => {
            if (m.key === PUSAT) return <TombolPintasan key={m.key} buka={lembar === 'pintasan'} onPilih={m.onPilih} />;
            const aktif = aktifKah(m);
            return (
              <button key={m.key} type="button" onClick={m.onPilih} aria-current={aktif ? 'page' : undefined}
                aria-label={m.badge ? `${m.label}, ${m.badge} baru` : m.label}
                aria-haspopup={m.key === '__menu' ? 'dialog' : undefined}
                className="relative flex flex-col items-center justify-center gap-[4px] min-w-0 select-none [-webkit-tap-highlight-color:transparent]"
                style={{ color: aktif ? '#ffffff' : NAV_REDUP }}>
                {aktif && <span aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 w-[28px] h-[3px] rounded-b-[3px]" style={{ background: EMAS }} />}
                <span className="pil-nav flex items-center justify-center w-[56px] h-[30px]" style={{ position: 'relative' }}>
                  <IkonNav ikon={m.ikon} ukuran={22} />
                  {!!m.badge && m.badge > 0 && (
                    <span className="absolute top-[-2px] right-[8px] min-w-[16px] h-[16px] px-[4px] rounded-full text-[10px] font-extrabold leading-none flex items-center justify-center tabular-nums"
                      style={{ background: EMAS, color: NAVY }}>
                      {m.badge > 99 ? '99+' : m.badge}
                    </span>
                  )}
                </span>
                <span className={`w-full px-[2px] truncate text-center text-[11px] leading-none tracking-[0.01em] ${aktif ? 'font-bold' : 'font-medium'}`}>{m.pendek ?? m.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {lembar === 'pintasan' && (
        <LembarMobile judul="Buat request baru" onTutup={() => setLembar(null)}>
          <div className="flex flex-col gap-2.5">
            {pintasan.map(m => {
              const [latar, warna] = warnaModul(m.key.replace(/^__buat-/, ''));
              return (
                <button key={m.key} type="button" onClick={() => pilih(m)}
                  className="flex items-center gap-4 w-full min-h-[68px] px-3.5 rounded-2xl text-left transition-transform active:scale-[0.99]"
                  style={{ background: '#f6f8fb', border: '1px solid #e3e8f0' }}>
                  <span className="w-[46px] h-[46px] shrink-0 rounded-[14px] flex items-center justify-center" style={{ background: latar, color: warna }}>
                    <IkonNav ikon={m.ikon} ukuran={23} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-bold text-slate-900">{m.label}</span>
                    <span className="block text-[12.5px] text-slate-500 truncate">{m.keterangan}</span>
                  </span>
                  <svg aria-hidden="true" focusable="false" className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              );
            })}
          </div>
        </LembarMobile>
      )}

      {lembar === 'menu' && (
        <LembarMobile judul="Semua menu" onTutup={() => setLembar(null)}>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4">
            {semua.map(m => <UbinMenu key={m.key} m={m} onPilih={() => pilih(m)} />)}
          </div>
          <h3 className="mt-6 mb-1 text-[12px] font-bold tracking-[0.08em] uppercase text-slate-500">Akun</h3>
          <DaftarAkun isi={isiAkun} pilih={pilih} />
        </LembarMobile>
      )}

      {lembar === 'akun' && (
        <LembarMobile judul="Akun" onTutup={() => setLembar(null)}>
          <DaftarAkun isi={isiAkun} pilih={pilih} />
        </LembarMobile>
      )}
    </>
  );
}
