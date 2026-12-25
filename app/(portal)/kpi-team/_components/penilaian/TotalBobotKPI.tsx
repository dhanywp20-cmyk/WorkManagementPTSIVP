'use client';

import type { Dispatch, SetStateAction } from 'react';
import { KPISettings, totalBobotKpi } from '../shared';

export function TotalBobotKPI({ kpiSettings, setKpiSettings, teks }: {
  kpiSettings: KPISettings;
  setKpiSettings: Dispatch<SetStateAction<KPISettings>>;
  teks: 'text-xs' | 'text-sm';
}) {
  const total = totalBobotKpi(kpiSettings);
  const wajib = kpiSettings.wajibTotal100 !== false;
  const pas = total === 100;
  return (
    <>
      <div className="mt-3 flex items-center justify-between">
        <span className={`${teks} text-slate-500`}>Total bobot sekarang:</span>
        <span className={`${teks} font-black ${pas ? 'text-emerald-700' : wajib ? 'text-red-500' : 'text-amber-600'}`}>
          {total}%{pas ? ' ✓' : wajib ? ' ⚠ harus 100%' : ''}
        </span>
      </div>
      <label className={`mt-3 flex items-start gap-2 ${teks} text-slate-600 cursor-pointer`}>
        <input type="checkbox" className="mt-0.5 accent-emerald-600" checked={wajib}
          onChange={e => setKpiSettings(p => ({ ...p, wajibTotal100: e.target.checked }))} />
        <span>
          <span className="font-semibold">Wajib total 100%</span>
          <span className="block text-slate-500">
            {wajib ? 'Pengaturan baru bisa disimpan bila total bobot tepat 100%.' : `Total bebas: skor akhir tertinggi = total bobot (sekarang ${total}).`}
          </span>
        </span>
      </label>
    </>
  );
}
