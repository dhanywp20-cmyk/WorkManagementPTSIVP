'use client';

import {
  type AktivitasTipe, TIPE_CFG, STATUS_PROJECT_WARNA, THEME, fontMono, fmtTgl, STATUS_PROJECT,
} from './tampilan';
import type { CSSProperties } from 'react';
import { Ikon } from '@/components/ui/Ikon';
import { bisaDiklik } from '@/components/ui/bisa-diklik';
import { ViewIconBtn } from '@/components';
import type { RingkasanProject } from '@/lib/proyek/ringkasan';
import type { HasilPaginasi } from '@/components/index';
import { diMasaDepan } from './linimasa';

export function Jumlah({ n, tipe }: { n: number; tipe: AktivitasTipe }) {
  if (!n) return <span className="text-[11px] text-gray-400">—</span>;
  return (
    <span className="inline-flex min-w-[28px] justify-center px-1.5 py-0.5 rounded-sm text-[11px] font-bold tabular-nums"
      style={{ background: TIPE_CFG[tipe].bg, color: TIPE_CFG[tipe].color }}>{n}</span>
  );
}

interface TabelProjectProps {
  hal: HasilPaginasi<RingkasanProject>;
  bukaProject: (id: string | null) => void;
}

export function TabelProject({ hal, bukaProject }: TabelProjectProps) {
  return (
    <div className="hidden md:block overflow-x-auto bg-slate-100/60 px-3 pb-2">
      <table className="w-full tabel-kartu" style={{ tableLayout: 'fixed', minWidth: '1180px' }}>
        <colgroup>
          <col style={{ width: '44px' }} />
          <col style={{ width: '92px' }} />
          <col style={{ width: '24%' }} />
          <col style={{ width: '22%' }} />
          <col style={{ width: '13%' }} />
          <col style={{ width: '64px' }} />
          <col style={{ width: '64px' }} />
          <col style={{ width: '64px' }} />
          <col style={{ width: '64px' }} />
          <col style={{ width: '104px' }} />
          <col style={{ width: '88px' }} />
          <col style={{ width: '52px' }} />
        </colgroup>
        <thead>
          <tr>
            {['No', 'Kode', 'Nama Project', 'Lokasi', 'Sales'].map((h, i) => (
              <th key={h} className={`px-3 py-2.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide ${i === 0 ? 'text-center' : 'text-left'}`}>{h}</th>
            ))}
            {(['schedule', 'ticket', 'design', 'review'] as AktivitasTipe[]).map(t => (
              <th key={t} className="px-1 py-2.5 text-[11px] font-bold uppercase tracking-wide text-center" style={{ color: TIPE_CFG[t].color }}
                title={TIPE_CFG[t].label}><Ikon nama={TIPE_CFG[t].icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /> {TIPE_CFG[t].pendek}</th>
            ))}
            <th className="px-3 py-2.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide text-left" title="Tanggal terbaru dari jadwal, ticket, request design, atau form review project ini">Terakhir</th>
            <th className="px-3 py-2.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide text-left">Status</th>
            <th className="px-1 py-2.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide text-center"><span className="sr-only">Aksi</span></th>
          </tr>
        </thead>
        <tbody>
          {hal.potongan.map((p, idx) => {
            const st = STATUS_PROJECT_WARNA[p.status];
            return (
              <tr key={p.project_id} className="cursor-pointer" {...bisaDiklik(() => bukaProject(p.project_id), { peran: false })}
                style={{ '--aksen-baris': THEME.color, '--bg-baris-sorot': '#eef2ff' } as CSSProperties}>
                <td className="px-3 py-3 text-center align-middle">
                  <span className="text-[11px] font-bold text-gray-500">{hal.mulai + idx + 1}</span>
                </td>
                <td className="px-3 py-3 align-middle">
                  <span className="text-[11px] font-bold text-indigo-600" style={fontMono}>{p.code}</span>
                </td>
                <td className="px-3 py-3 align-middle">
                  <p className="text-xs font-bold text-gray-800 leading-snug wrap-break-word">{p.name}</p>
                  {p.customer && <p className="text-[11px] text-gray-500 font-semibold mt-0.5 truncate">{p.customer}</p>}
                </td>
                <td className="px-3 py-3 align-middle">
                  <p className="text-[11px] text-gray-600 line-clamp-2" title={p.location ?? undefined}>{p.location || <span className="text-gray-400">—</span>}</p>
                </td>
                <td className="px-3 py-3 align-middle">
                  {p.sales_name ? (
                    <>
                      <p className="text-[11px] font-semibold text-gray-700 truncate">{p.sales_name}</p>
                      {p.sales_division && <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">{p.sales_division}</p>}
                    </>
                  ) : <span className="text-[11px] text-gray-400">—</span>}
                </td>
                <td className="px-1 py-3 align-middle text-center"><Jumlah n={p.schedule_count} tipe="schedule" /></td>
                <td className="px-1 py-3 align-middle text-center"><Jumlah n={p.ticket_count} tipe="ticket" /></td>
                <td className="px-1 py-3 align-middle text-center"><Jumlah n={p.design_count} tipe="design" /></td>
                <td className="px-1 py-3 align-middle text-center"><Jumlah n={p.review_count} tipe="review" /></td>
                <td className="px-3 py-3 align-middle">
                  <span className="text-[11px] font-semibold text-gray-600 whitespace-nowrap" style={fontMono}>{fmtTgl(p.last_activity)}</span>
                  {diMasaDepan(p.last_activity) && <span className="block text-[10px] font-bold text-cyan-700" title="Tanggal jadwal Request Schedule yang akan datang">akan datang</span>}
                </td>
                <td className="px-3 py-3 align-middle">
                  <span className="px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap" style={{ background: st.bg, color: st.color }}>
                    {STATUS_PROJECT[p.status]}
                  </span>
                </td>
                <td className="px-1 py-3 align-middle text-center" onClick={e => e.stopPropagation()}>
                  <ViewIconBtn onClick={() => bukaProject(p.project_id)} label={`Lihat ${p.name}`} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
