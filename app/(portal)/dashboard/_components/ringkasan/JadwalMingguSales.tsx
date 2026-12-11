'use client';

import React, { useMemo, useState } from 'react';
import { susunMinggu, fmtTanggal, type BarisJadwalSales } from '@/lib/ringkasan-sales';
import { jumlahJadwal } from '@/lib/jadwal/sebatch';
import { BATAS_GESER_MINGGU, labelMinggu } from '@/lib/kinerja-tim';
import { UBIN, BAYANG_UBIN, LABEL_UBIN } from '@/components/shared/ubin';
import { rentangMinggu } from '../widgets/daftar-tim';

export function JadwalMingguSales({ jadwal, hariIni, loading, aksi }: {
  jadwal: BarisJadwalSales[]; hariIni: string; loading: boolean; aksi?: React.ReactNode;
}) {
  const [geser, setGeser] = useState(0);
  const { mulai, akhir } = rentangMinggu(geser);
  const kataMinggu = labelMinggu(geser);
  const hari = useMemo(() => susunMinggu(jadwal, mulai), [jadwal, mulai]);
  const jumlah = useMemo(() => jumlahJadwal(jadwal.filter(r => r.status !== 'cancelled' && (r.due_date ?? '') >= mulai && (r.due_date ?? '') <= akhir)), [jadwal, mulai, akhir]);

  return (
    <section className={`${UBIN} !p-0`} style={{ boxShadow: BAYANG_UBIN }} aria-busy={loading}>
      <div className="flex items-center justify-between gap-2 flex-wrap px-4 pt-3.5 pb-2">
        <div className="min-w-0">
          <h2 className={LABEL_UBIN}>Jadwal customer</h2>
          <p className="text-[11.5px] text-slate-500 mt-0.5">{kataMinggu.charAt(0).toUpperCase() + kataMinggu.slice(1)} · {jumlah} jadwal</p>
        </div>
        <div className="bb-pilih-minggu" role="group" aria-label="Pilih minggu">
          <button type="button" onClick={() => setGeser(geser - 1)} disabled={geser <= -BATAS_GESER_MINGGU} aria-label="Minggu sebelumnya" title="Minggu sebelumnya">‹</button>
          <button type="button" className="bb-pilih-minggu-label" onClick={() => setGeser(0)} disabled={geser === 0}
            title={geser === 0 ? 'Minggu ini' : 'Kembali ke minggu ini'} aria-live="polite">
            {fmtTanggal(mulai)} – {fmtTanggal(akhir)}
          </button>
          <button type="button" onClick={() => setGeser(geser + 1)} disabled={geser >= BATAS_GESER_MINGGU} aria-label="Minggu berikutnya" title="Minggu berikutnya">›</button>
        </div>
      </div>
      <ul className="px-4 text-[12.5px] flex-1">
        {hari.map(h => {
          const kini = h.tanggal === hariIni;
          return (
            <li key={h.tanggal} className={`flex gap-3 py-1.5 border-b border-slate-100 last:border-b-0 ${kini ? 'bg-cyan-50 -mx-2 px-2 rounded-lg border-b-0' : ''}`}>
              <span className={`w-14 shrink-0 font-bold ${kini ? 'text-cyan-800' : 'text-slate-500'}`}>{h.label}</span>
              {h.acara.length === 0 ? (
                <span className="text-slate-400">{loading ? '…' : 'Tidak ada jadwal'}</span>
              ) : (
                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                  {h.acara.map(a => (
                    <span key={a.kunci} className="flex gap-2 min-w-0">
                      <span className="truncate text-slate-800">
                        {a.jam && <span className="font-semibold tabular-nums">{a.jam} </span>}
                        {a.jenis} · {a.customer}
                      </span>
                      {a.selesai && <span className="ml-auto shrink-0 font-semibold text-green-700" title="Selesai">✓</span>}
                    </span>
                  ))}
                </span>
              )}
              {kini && <span className="shrink-0 font-bold text-cyan-800">Hari ini</span>}
            </li>
          );
        })}
      </ul>
      {aksi && <div className="px-4 py-3 border-t border-slate-100 mt-1">{aksi}</div>}
    </section>
  );
}
