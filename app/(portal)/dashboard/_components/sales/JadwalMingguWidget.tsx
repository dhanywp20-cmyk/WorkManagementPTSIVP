'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { ingat } from '@/lib/umum/cache-singkat';
import { BATAS_GESER_MINGGU, labelMinggu } from '@/lib/kpi/kinerja-tim';
import { fmtTanggal, jumlahAcara, susunJadwalMinggu, type BarisJadwalMinggu } from '@/lib/jadwal/minggu-sales';
import { UBIN, BAYANG_UBIN, LABEL_UBIN, AKSEN_UTAMA } from '@/components/ui/Ubin';
import { rentangMinggu, tanggalWIB } from '../widgets/daftar-tim';
import type { WidgetProps } from '../widgets/Primitives';
import { DaftarJadwalHp, KalenderMinggu } from './JadwalMingguIsi';
import { useTungguData } from '../beranda/kesiapan';

const UMUR = 60_000;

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
  useTungguData(loading);
  const hari = useMemo(() => susunJadwalMinggu(data, mulai), [data, mulai]);
  const jumlah = jumlahAcara(hari);
  const kata = labelMinggu(geser);

  return (
    <section className={`${UBIN} !p-0 bb-jm`} style={{ boxShadow: BAYANG_UBIN }} aria-busy={loading}>
      <div className="flex items-center gap-2 flex-wrap px-5 pt-4 pb-3">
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

      <KalenderMinggu hari={hari} hariIni={hariIni} loading={loading} />
      <DaftarJadwalHp hari={hari} hariIni={hariIni} loading={loading} />
      {!loading && jumlah === 0 && (
        <div className="px-5 py-3 border-t border-slate-100">
          <button type="button" onClick={() => openMenu('reminder-schedule')}
            className="text-[12px] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
            + Request Schedule
          </button>
        </div>
      )}
    </section>
  );
};
