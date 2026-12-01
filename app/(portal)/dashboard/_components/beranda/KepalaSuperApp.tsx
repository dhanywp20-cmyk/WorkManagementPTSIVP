'use client';
import type { RingkasAgenda } from '../workcenter/PanelAgenda';
import type { Urgency } from '../workcenter/useWorkQueue';
import { bagiNav, bukaAkunMobile, bukaMenuMobile, type MenuNav } from '../nav-bawah';
import { IkonNav } from '../ubin-menu';
import { bukaCari, bukaNotif, useJumlahNotif } from '../sinyal-hp';
import { NAVY, EMAS } from '../tema-hp';
import { LogoMerek } from '@/components/shared';
import { useMerek } from '@/lib/merek/inti';

const MAKS_MODUL = 6;
const TEKS_REDUP = '#4a5872';
const GARIS = '#dde3ec';
const WARNA_TITIK: Record<Urgency, string> = { urgent: '#b42318', pending: '#b45309', upcoming: NAVY };

const IKON_SEMUA = (
  <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
  </svg>
);

const tanggalHariIni = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const lihatAgenda = () => document.querySelector('.bb-samping')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function Judul({ children }: { children: string }) {
  return <h2 className="m-0 text-[11px] font-bold tracking-[0.08em]" style={{ color: TEKS_REDUP }}>{children}</h2>;
}

function Angka({ label, n, garis }: { label: string; n: number | null; garis?: boolean }) {
  return (
    <div className="flex flex-col gap-[2px] px-[14px] py-[12px] min-w-0" style={garis ? { borderRight: '1px solid #e6eaf1' } : undefined}>
      <span className="text-[11px] font-semibold tracking-[0.06em] truncate" style={{ color: TEKS_REDUP }}>{label}</span>
      <span className="text-[22px] font-extrabold leading-tight tabular-nums text-slate-900">{n ?? '–'}</span>
    </div>
  );
}

function UbinModul({ m, onPilih }: { m: Pick<MenuNav, 'key' | 'label' | 'pendek' | 'ikon' | 'badge'>; onPilih: () => void }) {
  return (
    <button type="button" onClick={onPilih} aria-label={m.badge ? `${m.label}, ${m.badge} baru` : m.label}
      className="flex items-center gap-[10px] h-[48px] px-[12px] rounded-[10px] bg-white text-left text-[14px] font-semibold text-slate-900 min-w-0 active:bg-slate-50"
      style={{ border: `1px solid ${GARIS}` }}>
      <span className="shrink-0" style={{ color: NAVY }}><IkonNav ikon={m.ikon} ukuran={20} /></span>
      <span className="flex-1 truncate">{m.pendek ?? m.label}</span>
      {!!m.badge && m.badge > 0 && (
        <span className="min-w-[18px] h-[18px] px-[5px] rounded-full bg-red-700 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">{m.badge > 99 ? '99+' : m.badge}</span>
      )}
    </button>
  );
}

export function KepalaSuperApp({ judul, inisial, menu, adaAgenda, ringkas, openMenu }: {
  judul: string;
  inisial: string;
  menu: MenuNav[];
  adaAgenda: boolean;
  ringkas: RingkasAgenda | null;
  openMenu: (key: string) => void;
}) {
  const merek = useMerek();
  const notif = useJumlahNotif();
  const { semua } = bagiNav(menu);
  const perluSemua = semua.length > MAKS_MODUL;
  const modul = perluSemua ? semua.slice(0, MAKS_MODUL - 1) : semua;
  const cariMenu = (key: string) => semua.find(m => m.key === key);

  return (
    <section className="kepala-superapp md:hidden" aria-label="Beranda" style={{ background: '#eef1f6' }}>
      <div className="px-[20px] pt-[18px] pb-[20px] flex flex-col gap-[16px] text-white" style={{ background: NAVY }}>
        <div className="flex items-center gap-[10px]">
          <LogoMerek ukuran="sm" />
          <span className="flex-1 min-w-0 truncate text-[14px] font-semibold">{merek.namaPlatform}</span>
          <button type="button" onClick={bukaNotif} aria-label={notif > 0 ? `Notifikasi, ${notif} baru` : 'Notifikasi'}
            className="relative w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0 active:bg-white/10"
            style={{ border: '1px solid rgba(255,255,255,0.22)' }}>
            <svg aria-hidden="true" focusable="false" className="w-[20px] h-[20px]" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {notif > 0 && (
              <span aria-hidden="true" className="absolute top-[-5px] right-[-5px] min-w-[18px] h-[18px] px-[4px] rounded-full text-[10px] font-extrabold leading-none flex items-center justify-center tabular-nums"
                style={{ background: EMAS, color: NAVY }}>
                {notif > 99 ? '99+' : notif}
              </span>
            )}
          </button>
          <button type="button" onClick={bukaAkunMobile} aria-label="Akun"
            className="w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0 text-[14px] font-bold active:bg-white/20"
            style={{ background: 'rgba(255,255,255,0.14)' }}>
            {inisial}
          </button>
        </div>
        <div className="flex flex-col gap-[3px] min-w-0">
          <span className="text-[13px] capitalize" style={{ color: '#c9d3e6' }} suppressHydrationWarning>{tanggalHariIni()}</span>
          <h1 className="m-0 text-[22px] font-bold leading-tight truncate">{judul}</h1>
        </div>
        <button type="button" onClick={bukaCari}
          className="w-full h-[44px] px-[14px] rounded-[10px] flex items-center gap-[10px] text-left"
          style={{ background: 'rgba(255,255,255,0.12)', color: '#c9d3e6' }}>
          <svg aria-hidden="true" focusable="false" className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
          </svg>
          <span className="text-[14px] truncate">Cari proyek, tiket, pelanggan</span>
        </button>
      </div>

      <div className="px-[16px] pt-[16px] pb-[8px] flex flex-col gap-[18px]">
        {adaAgenda && (
          <div className="grid grid-cols-3 rounded-[12px] bg-white" style={{ border: `1px solid ${GARIS}` }}>
            <Angka label="JADWAL" n={ringkas?.jadwal ?? null} garis />
            <Angka label="TIKET" n={ringkas?.tiket ?? null} garis />
            <Angka label="PROYEK" n={ringkas?.proyek ?? null} />
          </div>
        )}

        {modul.length > 0 && (
          <nav aria-label="Modul" className="flex flex-col gap-[8px]">
            <Judul>MODUL</Judul>
            <div className="grid grid-cols-2 gap-[8px]">
              {modul.map(m => <UbinModul key={m.key} m={m} onPilih={m.onPilih} />)}
              {perluSemua && <UbinModul m={{ key: '__semua', label: 'Semua modul', ikon: IKON_SEMUA }} onPilih={bukaMenuMobile} />}
            </div>
          </nav>
        )}

        {adaAgenda && (
          <div className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between">
              <Judul>AGENDA HARI INI</Judul>
              <button type="button" onClick={lihatAgenda} className="min-h-[40px] px-[2px] text-[13px] font-semibold" style={{ color: NAVY }}>Lihat semua</button>
            </div>
            <div className="rounded-[12px] bg-white flex flex-col overflow-hidden" style={{ border: `1px solid ${GARIS}` }}>
              {ringkas && ringkas.daftar.length === 0 && <p className="m-0 px-[14px] py-[14px] text-[13px]" style={{ color: TEKS_REDUP }}>Tidak ada agenda mendesak hari ini.</p>}
              {ringkas?.daftar.map((t, i) => {
                const mod = cariMenu(t.menuKey);
                return (
                  <button key={t.id} type="button" onClick={() => openMenu(t.menuKey)}
                    className="flex items-center gap-[12px] px-[14px] py-[12px] text-left active:bg-slate-50"
                    style={i > 0 ? { borderTop: '1px solid #e6eaf1' } : undefined}>
                    <span aria-hidden="true" className="w-[8px] h-[8px] rounded-full shrink-0" style={{ background: WARNA_TITIK[t.urgency] }} />
                    <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
                      <span className="text-[14px] font-semibold text-slate-900 truncate">{t.title}</span>
                      <span className="text-[12px] truncate" style={{ color: TEKS_REDUP }}>{[mod?.pendek ?? mod?.label, t.subtitle].filter(Boolean).join(' · ')}</span>
                    </span>
                    {t.urgency === 'urgent' && <span className="text-[12px] font-semibold shrink-0" style={{ color: '#b42318' }}>Mendesak</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
