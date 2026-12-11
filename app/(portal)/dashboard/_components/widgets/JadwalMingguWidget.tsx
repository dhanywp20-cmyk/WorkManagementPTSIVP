'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ingat } from '@/lib/cache-singkat';
import { BATAS_GESER_MINGGU, labelMinggu } from '@/lib/kinerja-tim';
import { fmtTanggal, jumlahAcara, susunJadwalMinggu, type BarisJadwalMinggu } from '@/lib/jadwal-minggu-sales';
import { Ikon } from '@/components/shared/Ikon';
import { UBIN, BAYANG_UBIN, LABEL_UBIN, AKSEN_UTAMA } from '@/components/shared/ubin';
import { rentangMinggu, tanggalWIB } from './daftar-tim';
import type { WidgetProps } from './primitives';

const UMUR = 60_000;
const KOLOM = 'grid grid-cols-[52px_minmax(0,1fr)] md:grid-cols-[64px_48px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.1fr)_20px] gap-x-4';
const SEL = 'col-start-2 md:col-start-auto min-w-0';
const BARIS = 'px-5 py-2 md:min-h-[42px] items-start md:items-center';

function useJadwalMinggu(user: WidgetProps['user'], mulai: string, akhir: string) {
  const [hasil, setHasil] = useState<{ kunci: string; data: BarisJadwalMinggu[] } | null>(null);
  const kunci = `jadwal-minggu-sales:${user.id}:${mulai}`;
  useEffect(() => {
    let alive = true;
    const nama = user.full_name ?? '', akun = user.username ?? '';
    ingat(kunci, () => supabase.from('reminders')
      .select('id,project_name,category,status,assign_name,installer_name,address,due_date,due_time')
      .or(`sales_name.eq.${nama},created_by.eq.${akun}`).not('is_deleted', 'is', true)
      .gte('due_date', mulai).lte('due_date', akhir).neq('status', 'cancelled')
      .order('due_date').limit(200), UMUR)
      .then(r => { if (alive) setHasil({ kunci, data: (r.data ?? []) as BarisJadwalMinggu[] }); },
        () => { if (alive) setHasil({ kunci, data: [] }); });
    return () => { alive = false; };
  }, [kunci, user.full_name, user.username, mulai, akhir]);
  return { loading: hasil?.kunci !== kunci, data: hasil?.kunci === kunci ? hasil.data : [] };
}

export const JadwalMingguWidget: React.FC<WidgetProps> = ({ user, openMenu }) => {
  const [geser, setGeser] = useState(0);
  const { mulai, akhir } = rentangMinggu(geser);
  const hariIni = tanggalWIB();
  const { loading, data } = useJadwalMinggu(user, mulai, akhir);
  const hari = useMemo(() => susunJadwalMinggu(data, mulai), [data, mulai]);
  const jumlah = jumlahAcara(hari);
  const kata = labelMinggu(geser);

  return (
    <section className={`${UBIN} !p-0`} style={{ boxShadow: BAYANG_UBIN }} aria-busy={loading}>
      <div className="flex items-center gap-2 flex-wrap px-5 pt-3.5 pb-2.5">
        <div className="flex-1 min-w-0">
          <h3 className={LABEL_UBIN}>Jadwal {kata}</h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            {loading ? 'Memuat…' : `${jumlah} jadwal · apa, di mana & tim PTS yang datang`}
          </p>
        </div>
        <div className="bb-pilih-minggu" role="group" aria-label="Pilih minggu">
          <button type="button" onClick={() => setGeser(geser - 1)} disabled={geser <= -BATAS_GESER_MINGGU} aria-label="Minggu sebelumnya" title="Minggu sebelumnya">‹</button>
          <button type="button" className="bb-pilih-minggu-label" onClick={() => setGeser(0)} disabled={geser === 0}
            title={geser === 0 ? 'Minggu ini' : 'Kembali ke minggu ini'} aria-live="polite">
            {fmtTanggal(mulai)} – {fmtTanggal(akhir)}
          </button>
          <button type="button" onClick={() => setGeser(geser + 1)} disabled={geser >= BATAS_GESER_MINGGU} aria-label="Minggu berikutnya" title="Minggu berikutnya">›</button>
        </div>
        <button type="button" onClick={() => openMenu('reminder-schedule')}
          className="text-[12px] font-semibold shrink-0 hover:underline underline-offset-2" style={{ color: AKSEN_UTAMA }}>
          Lihat semua →
        </button>
      </div>

      <div className={`${KOLOM} hidden md:grid px-5 py-2 bg-slate-50 border-y border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500`} aria-hidden="true">
        <span>Hari</span><span>Jam</span><span>Customer</span><span>Kegiatan</span><span className="pl-[19px]">Lokasi</span><span className="pl-[19px]">Tim PTS</span><span />
      </div>
      <ul className="text-[12.5px] divide-y divide-slate-100">
        {hari.map(h => {
          const kini = h.tanggal === hariIni;
          const sorot = kini ? 'bg-teal-50 shadow-[inset_3px_0_0_#0d9488]' : '';
          const warnaHari = kini ? 'text-teal-800' : 'text-slate-500';
          const label = (
            <span className={`font-bold whitespace-nowrap ${warnaHari}`} title={kini ? 'Hari ini' : undefined}>
              {h.label}
              {kini && <span className="md:hidden block text-[10.5px] text-teal-700">Hari ini</span>}
            </span>
          );
          if (h.acara.length === 0) {
            return (
              <li key={h.tanggal} className={`${KOLOM} ${BARIS} ${sorot}`}>
                {label}
                <span className={`${SEL} md:col-span-6 text-slate-400`}>{loading ? '…' : 'Tidak ada jadwal'}</span>
              </li>
            );
          }
          return (
            <li key={h.tanggal} className={sorot}>
              {h.acara.map((a, i) => (
                <div key={a.kunci} className={`${KOLOM} ${BARIS} gap-y-0.5 ${i > 0 ? 'border-t border-slate-100' : ''}`}>
                  <span className="row-span-6 md:row-span-1">{i === 0 ? label : ''}</span>
                  <span className={`${SEL} font-semibold tabular-nums text-slate-900`}>
                    {a.jam || '—'}
                    {a.selesai && <span className="md:hidden ml-2 text-[11.5px] font-bold text-green-700">✓ Selesai</span>}
                  </span>
                  <span className={`${SEL} font-semibold text-slate-900 truncate`} title={a.customer}>{a.customer}</span>
                  <span className={`${SEL} text-slate-500 truncate`} title={a.kegiatan}>{a.kegiatan}</span>
                  <span className={`${SEL} flex items-center gap-1.5 text-slate-700`} title={a.alamat || undefined}>
                    <Ikon nama="📍" ukuran={13} className="shrink-0 text-slate-400" />
                    <span className="truncate">{a.lokasi || 'Lokasi belum diisi'}</span>
                  </span>
                  <span className={`${SEL} flex items-center gap-1.5 text-slate-700`} title={[...a.tim, ...a.installer.map(n => `Installer: ${n}`)].join(', ') || undefined}>
                    <Ikon nama="👥" ukuran={13} className="shrink-0 text-slate-400" />
                    <span className="truncate">
                      {a.tim.length ? a.tim.join(', ') : 'Belum ditugaskan'}
                      {a.installer.length > 0 && <span className="text-[11.5px] text-slate-500"> · Installer: {a.installer.join(', ')}</span>}
                    </span>
                  </span>
                  <span className="hidden md:block font-bold text-green-700 text-center" title={a.selesai ? 'Selesai' : undefined}>{a.selesai ? '✓' : ''}</span>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      {!loading && jumlah === 0 && (
        <div className="px-5 pb-4">
          <button type="button" onClick={() => openMenu('reminder-schedule')}
            className="text-[12px] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
            + Request Schedule
          </button>
        </div>
      )}
    </section>
  );
};
