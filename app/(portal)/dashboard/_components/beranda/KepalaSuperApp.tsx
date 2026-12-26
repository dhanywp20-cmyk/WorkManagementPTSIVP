'use client';
import type { RingkasAgenda } from '../workcenter/PanelAgenda';
import type { Urgency } from '../workcenter/tipe-agenda';
import { bukaAkunMobile, type MenuNav } from '../mobile/nav-bawah';
import { bukaCari, bukaNotif, useJumlahNotif } from '../mobile/sinyal-hp';
import { NAVY, EMAS } from '../mobile/tema-hp';
import { LogoMerek } from '@/components';
import { useMerek } from '@/lib/merek/inti';

const TEKS_REDUP = 'var(--hp-redup, #4a5872)';
const TAUTAN = 'var(--hp-tautan, #0b1f4a)';
const GARIS = 'var(--hp-garis, #dde3ec)';
const WARNA_TITIK: Record<Urgency, string> = { urgent: 'var(--hp-bahaya, #b42318)', pending: 'var(--hp-waspada, #b45309)', upcoming: TAUTAN };

const tanggalHariIni = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const lihatAgenda = () => document.querySelector('.bb-samping')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function Judul({ children }: { children: string }) {
  return <h2 className="m-0 text-[11px] font-bold tracking-[0.08em]" style={{ color: TEKS_REDUP }}>{children}</h2>;
}

export function KepalaSuperApp({ judul, inisial, menu, adaAgenda, ringkas, openMenu, openUrl }: {
  judul: string;
  inisial: string;
  menu: MenuNav[];
  adaAgenda: boolean;
  ringkas: RingkasAgenda | null;
  openMenu: (key: string) => void;
  openUrl: (url: string, title: string) => void;
}) {
  const merek = useMerek();
  const notif = useJumlahNotif();
  const cariMenu = (key: string) => menu.find(m => m.key === key);

  return (
    <section className="kepala-superapp md:hidden" aria-label="Beranda" style={{ background: 'var(--hp-latar, #eef1f6)' }}>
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
          <div className="flex flex-col gap-[8px]">
            <div className="flex items-center justify-between">
              <Judul>AGENDA HARI INI</Judul>
              <button type="button" onClick={lihatAgenda} className="min-h-[40px] px-[2px] text-[13px] font-semibold" style={{ color: TAUTAN }}>Lihat semua</button>
            </div>
            <div className="rounded-[12px] bg-white flex flex-col overflow-hidden" style={{ border: `1px solid ${GARIS}` }}>
              {ringkas && ringkas.daftar.length === 0 && <p className="m-0 px-[14px] py-[14px] text-[13px]" style={{ color: TEKS_REDUP }}>Tidak ada agenda mendesak hari ini.</p>}
              {ringkas?.daftar.map((t, i) => {
                const mod = cariMenu(t.menuKey);
                return (
                  <button key={t.id} type="button" onClick={() => (t.url ? openUrl(t.url, t.title) : openMenu(t.menuKey))}
                    className="flex items-center gap-[12px] px-[14px] py-[12px] text-left active:bg-slate-50"
                    style={i > 0 ? { borderTop: '1px solid #e6eaf1' } : undefined}>
                    <span aria-hidden="true" className="w-[8px] h-[8px] rounded-full shrink-0" style={{ background: WARNA_TITIK[t.urgency] }} />
                    <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
                      <span className="text-[14px] font-semibold text-slate-900 truncate">{t.title}</span>
                      <span className="text-[12px] truncate" style={{ color: TEKS_REDUP }}>{[mod?.pendek ?? mod?.label, t.subtitle].filter(Boolean).join(' · ')}</span>
                    </span>
                    {t.urgency === 'urgent' && <span className="text-[12px] font-semibold shrink-0" style={{ color: WARNA_TITIK.urgent }}>Mendesak</span>}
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
