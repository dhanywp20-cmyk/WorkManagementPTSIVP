'use client';

import React, { useMemo } from 'react';
import { hariIni } from '@/lib/checklist/inti';
import type { SumberSales } from '@/lib/sales/data';
import { hitungAngkaSales } from '@/lib/sales/ringkasan';
import { hasMenu } from '../widgets/permissions';
import { type WidgetProps, WidgetCard, BelumTermuat, Loading, QuickActionChip } from '../widgets/Primitives';
import { useDataSales } from './useDataSales';

type Nada = 'kuning' | 'merah';
interface Perhatian { jumlah: number; label: string; nada: Nada }
interface Rincian { label: string; value: number; sorot?: boolean }

function AnalyticStat({ accent, label, value, subs, perhatian, beres, gagal, onBuka }: {
  accent: string; label: string; value: number; subs: Rincian[];
  perhatian?: Perhatian | null; beres?: boolean; gagal: boolean; onBuka: () => void;
}) {
  return (
    <button type="button" onClick={onBuka} data-perhatian={gagal ? undefined : perhatian?.nada}
      title={perhatian && !gagal ? `${perhatian.jumlah} ${perhatian.label} - buka ${label}` : `Buka ${label}`}
      className="bb-stat rounded-xl px-3 py-2.5 sm:px-4 sm:py-3.5 relative overflow-hidden text-left w-full">
      <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent, opacity: perhatian ? 1 : 0.55 }} />
      <div className="flex items-start justify-between gap-2">
        <div className="text-2xl sm:text-3xl sm:leading-9 font-black tabular-nums leading-none" style={{ color: '#0f172a' }}>{gagal ? '—' : value}</div>
        {gagal ? <span className="bb-stat-pil" data-nada="kuning">Belum termuat</span>
          : perhatian ? <span className="bb-stat-pil" data-nada={perhatian.nada}><i aria-hidden="true" />{perhatian.jumlah} {perhatian.label}</span>
            : beres && value > 0 ? <span className="bb-stat-pil" data-nada="hijau">✓ Selesai</span> : null}
      </div>
      <div className="text-[11px] sm:text-[13px] font-bold mt-1 leading-tight" style={{ color: '#1e293b' }}>{label}</div>
      <div className="flex gap-3 sm:gap-4 mt-2 sm:mt-2.5">
        {subs.map(s => (
          <div key={s.label} className={s.sorot && s.value > 0 ? 'bb-stat-sorot' : undefined}>
            <div className="text-sm font-black tabular-nums leading-none text-slate-700">{gagal ? '—' : s.value}</div>
            <div className="text-[10.5px] text-slate-500 mt-0.5 whitespace-nowrap">{s.label}</div>
          </div>
        ))}
      </div>
    </button>
  );
}

const perlu = (jumlah: number, label: string, nada: Nada = 'kuning'): Perhatian | null => (jumlah > 0 ? { jumlah, label, nada } : null);

const PINTASAN: { menu: string; label: string; icon: string; warna: string; url?: string; judul?: string }[] = [
  { menu: 'reminder-schedule', label: 'Request Schedule', icon: '🗓️', warna: '#0891b2', url: '/reminder-schedule?buat=1', judul: 'Request Schedule' },
  { menu: 'request-design-project', label: 'Design Project', icon: '🏗️', warna: '#7c3aed', url: '/form-require-project?buat=1', judul: 'Request Design Project' },
  { menu: 'ticket-troubleshooting', label: 'Buat Ticket', icon: '🎫', warna: '#e11d48', url: '/ticketing?buat=1', judul: 'Ticket Troubleshooting' },
  { menu: 'form-bast', label: 'Form Review', icon: '⭐', warna: '#475569' },
  { menu: 'project-progress', label: 'Project Progress', icon: '📊', warna: '#0d9488' },
];

export const AngkaSales: React.FC<WidgetProps> = ({ user, openMenu, openUrl }) => {
  const { data, muatUlang } = useDataSales(user);
  const angka = useMemo(() => (data ? hitungAngkaSales(data, hariIni()) : null), [data]);
  const pintasan = PINTASAN.filter(p => hasMenu(user, p.menu));
  const ubin = (menu: string, sumber: SumberSales) => ({ gagal: !!data?.gagal.includes(sumber), onBuka: () => openMenu(menu) });

  return (
    <WidgetCard title="Analytics Saya" icon="📊" accent="#c8861d">
      {!data || !angka ? <Loading /> : (
        <>
          <div className="bb-stat-kisi">
            {hasMenu(user, 'reminder-schedule') && (
              <AnalyticStat {...ubin('reminder-schedule', 'jadwal')} accent="#0e7490" label="Request Schedule" value={angka.jadwal.total}
                perhatian={perlu(angka.jadwal.lewat, 'lewat tanggal', 'merah') ?? perlu(angka.jadwal.aktif, 'aktif')} beres
                subs={[{ label: 'Aktif', value: angka.jadwal.aktif, sorot: true }, { label: 'Selesai', value: angka.jadwal.selesai }]} />
            )}
            {hasMenu(user, 'request-design-project') && (
              <AnalyticStat {...ubin('request-design-project', 'desain')} accent="#6d28d9" label="Design Project" value={angka.desain.total}
                perhatian={perlu(angka.desain.pending, 'pending') ?? perlu(angka.desain.proses, 'diproses')} beres
                subs={[{ label: 'Pending', value: angka.desain.pending, sorot: true }, { label: 'Proses', value: angka.desain.proses, sorot: true }, { label: 'Selesai', value: angka.desain.selesai }]} />
            )}
            {hasMenu(user, 'ticket-troubleshooting') && (
              <AnalyticStat {...ubin('ticket-troubleshooting', 'tiket')} accent="#be123c" label="Ticket" value={angka.tiket.total}
                perhatian={perlu(angka.tiket.telat, 'lewat tenggat', 'merah') ?? perlu(angka.tiket.terbuka, 'aktif')} beres
                subs={[{ label: 'Aktif', value: angka.tiket.terbuka, sorot: true }, { label: 'Solved', value: angka.tiket.selesai }]} />
            )}
            {hasMenu(user, 'form-bast') && (
              <AnalyticStat {...ubin('form-bast', 'review')} accent="#b45309" label="Form Review/BAST" value={angka.review.total}
                perhatian={perlu(angka.review.belum, 'belum dinilai')} beres
                subs={[{ label: 'Demo', value: angka.review.demo }, { label: 'BAST', value: angka.review.bast }]} />
            )}
            {hasMenu(user, 'project-progress') && (
              <AnalyticStat {...ubin('project-progress', 'proyek')} accent="#0f766e" label="Project Progress" value={angka.proyek.total}
                perhatian={perlu(angka.proyek.terlambat, 'terlambat', 'merah') ?? perlu(angka.proyek.berjalan, 'berjalan')} beres
                subs={[{ label: 'Berjalan', value: angka.proyek.berjalan, sorot: true }, { label: 'Selesai', value: angka.proyek.selesai }]} />
            )}
          </div>
          {data.gagal.length > 0 && <div className="mt-3"><BelumTermuat onUlang={muatUlang} text="Sebagian data belum termuat." /></div>}
          {pintasan.length > 0 && (
            <div className="hidden md:flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
              {pintasan.map(p => (
                <QuickActionChip key={p.menu} label={p.label} icon={p.icon} warna={p.warna} onClick={() => (p.url ? openUrl(p.url, p.judul ?? p.label) : openMenu(p.menu))} />
              ))}
            </div>
          )}
        </>
      )}
    </WidgetCard>
  );
};

const MENU_ANGKA = ['reminder-schedule', 'request-design-project', 'form-bast', 'ticket-troubleshooting', 'project-progress'];

export const punyaAngkaSales = (user: WidgetProps['user']) => MENU_ANGKA.some(m => hasMenu(user, m));
