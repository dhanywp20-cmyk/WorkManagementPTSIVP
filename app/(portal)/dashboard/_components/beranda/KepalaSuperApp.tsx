'use client';
import type { RingkasAgenda } from '../workcenter/PanelAgenda';
import { bagiNav, bukaMenuMobile, type MenuNav } from '../nav-bawah';
import { UbinMenu } from '../ubin-menu';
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

export function KepalaSuperApp({ judul, tanggal, menu, adaAgenda, ringkas }: {
  judul: string;
  tanggal: string;
  menu: MenuNav[];
  adaAgenda: boolean;
  ringkas: RingkasAgenda | null;
}) {
  const merek = useMerek();
  const { semua } = bagiNav(menu);
  const perluSemua = semua.length > MAKS_UBIN;
  const ubin = perluSemua ? semua.slice(0, MAKS_UBIN - 1) : semua;

  return (
    <section className="kepala-superapp md:hidden" aria-label="Beranda">
      <div className={`px-5 pt-5 text-white ${adaAgenda ? 'pb-14' : 'pb-6'}`} style={{ background: merek.warnaUtama }}>
        <h1 className="text-[22px] font-extrabold leading-tight tracking-tight">{judul}</h1>
        <p className="text-[13px] font-medium mt-1" style={{ color: 'rgba(255,255,255,0.92)' }}>{tanggal}</p>
      </div>
      {adaAgenda && (
        <div className="relative mx-4 -mt-10 rounded-2xl bg-white grid grid-cols-3 py-3.5"
          style={{ boxShadow: '0 6px 20px rgba(15,23,42,0.10)' }} aria-live="polite">
          <Angka n={ringkas?.aksi ?? null} label="Perlu aksi" warna={ringkas?.aksi ? '#b91c1c' : undefined} />
          <Angka n={ringkas?.hari ?? null} label="Hari ini" />
          <Angka n={ringkas?.nanti ?? null} label="Mendatang" />
        </div>
      )}
      {ubin.length > 0 && (
        <nav aria-label="Menu cepat" className="grid grid-cols-4 gap-x-2 gap-y-4 px-4 pt-5 pb-1">
          {ubin.map(m => <UbinMenu key={m.key} m={m} onPilih={m.onPilih} />)}
          {perluSemua && (
            <UbinMenu m={{ key: '__semua', label: 'Semua menu', pendek: 'Semua', ikon: IKON_SEMUA, onPilih: bukaMenuMobile }} onPilih={bukaMenuMobile} />
          )}
        </nav>
      )}
    </section>
  );
}
