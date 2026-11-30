'use client';
import type { RingkasAgenda } from '../workcenter/PanelAgenda';
import { bagiNav, bukaMenuMobile, type MenuNav } from '../nav-bawah';
import { IkonNav, UbinMenu, warnaModul } from '../ubin-menu';
import { bukaCari, bukaNotif, useJumlahNotif } from '../sinyal-hp';
import { useMerek } from '@/lib/merek/inti';

const MAKS_UBIN = 8;

const IKON_SEMUA = (
  <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" strokeWidth={1.8} />
  </svg>
);

function Angka({ n, label, warna }: { n: number | null; label: string; warna?: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 min-w-0 px-1 [&:not(:last-child)]:border-r border-slate-100">
      <span className="text-[20px] font-extrabold leading-tight tabular-nums" style={{ color: warna ?? '#0f172a' }}>{n ?? '–'}</span>
      <span className="text-[12px] text-slate-600 truncate max-w-full">{label}</span>
    </div>
  );
}

const lihatAgenda = () => document.querySelector('.bb-samping')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export function KepalaSuperApp({ judul, menu, adaAgenda, ringkas, openMenu }: {
  judul: string;
  menu: MenuNav[];
  adaAgenda: boolean;
  ringkas: RingkasAgenda | null;
  openMenu: (key: string) => void;
}) {
  const merek = useMerek();
  const notif = useJumlahNotif();
  const { semua } = bagiNav(menu);
  const perluSemua = semua.length > MAKS_UBIN;
  const ubin = perluSemua ? semua.slice(0, MAKS_UBIN - 1) : semua;
  const ikonModul = (key: string) => semua.find(m => m.key === key)?.ikon;

  return (
    <section className="kepala-superapp md:hidden bg-slate-50" aria-label="Beranda">
      <div className={`px-5 pt-5 text-white ${adaAgenda ? 'pb-[60px]' : 'pb-6'}`} style={{ background: merek.warnaUtama }}>
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium truncate" style={{ color: 'rgba(255,255,255,0.92)' }}>{merek.namaPlatform}</p>
            <h1 className="text-[21px] font-extrabold leading-tight tracking-tight truncate">{judul}</h1>
          </div>
          <button type="button" onClick={bukaNotif} aria-label={notif > 0 ? `Notifikasi, ${notif} baru` : 'Notifikasi'}
            className="relative w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform"
            style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.28)' }}>
            <svg aria-hidden="true" focusable="false" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {notif > 0 && (
              <span aria-hidden="true" className="absolute top-[-4px] right-[-4px] min-w-[19px] h-[19px] px-[4px] rounded-full bg-white text-[10px] font-extrabold leading-none flex items-center justify-center tabular-nums"
                style={{ color: merek.warnaUtama, boxShadow: `0 0 0 2px ${merek.warnaUtama}` }}>
                {notif > 99 ? '99+' : notif}
              </span>
            )}
          </button>
        </div>
        <button type="button" onClick={bukaCari}
          className="mt-4 w-full h-[46px] px-3.5 rounded-[14px] bg-white flex items-center gap-2.5 text-left text-slate-500">
          <svg aria-hidden="true" focusable="false" className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
          </svg>
          <span className="text-[14px] truncate">Cari proyek, tiket, atau pelanggan</span>
        </button>
      </div>

      {adaAgenda && (
        <div className="relative mx-4 -mt-11 rounded-[18px] bg-white grid grid-cols-3 py-3.5" style={{ boxShadow: '0 6px 20px rgba(15,23,42,0.10)' }}>
          <Angka n={ringkas?.jadwal ?? null} label="Jadwal" />
          <Angka n={ringkas?.tiket ?? null} label="Tiket" warna={ringkas?.tiket ? '#b91c1c' : undefined} />
          <Angka n={ringkas?.proyek ?? null} label="Proyek" />
        </div>
      )}

      {ubin.length > 0 && (
        <nav aria-label="Menu cepat" className="grid grid-cols-4 gap-x-2 gap-y-4 px-4 pt-5">
          {ubin.map(m => <UbinMenu key={m.key} m={m} onPilih={m.onPilih} />)}
          {perluSemua && (
            <UbinMenu m={{ key: '__semua', label: 'Semua menu', pendek: 'Semua', ikon: IKON_SEMUA, onPilih: bukaMenuMobile }} onPilih={bukaMenuMobile} />
          )}
        </nav>
      )}

      {adaAgenda && (
        <div className="px-4 pt-5 pb-2 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-slate-900">Tugas hari ini</h2>
            <button type="button" onClick={lihatAgenda} className="min-h-[44px] px-1 text-[13px] font-semibold" style={{ color: merek.warnaUtama }}>Lihat semua</button>
          </div>
          {ringkas && ringkas.daftar.length === 0 && <p className="text-[13px] text-slate-600 pb-2">Tidak ada tugas mendesak hari ini.</p>}
          {ringkas?.daftar.map(t => {
            const [latar, warna] = warnaModul(t.menuKey);
            const ikon = ikonModul(t.menuKey);
            return (
              <button key={t.id} type="button" onClick={() => openMenu(t.menuKey)}
                className="flex items-center gap-3 rounded-[14px] bg-white px-3.5 py-3 text-left" style={{ boxShadow: '0 1px 2px rgba(15,23,42,0.06)' }}>
                <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: latar, color: warna }}>
                  {ikon ? <IkonNav ikon={ikon} ukuran={20} /> : null}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-semibold text-slate-900 truncate">{t.title}</span>
                  <span className={`block text-[12px] truncate ${t.urgency === 'urgent' ? 'font-semibold text-red-700' : 'text-slate-600'}`}>{t.subtitle}</span>
                </span>
                <svg aria-hidden="true" focusable="false" className="w-[18px] h-[18px] text-slate-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
