'use client';

import React from 'react';
import type { KPIData } from '@/lib/kpi-dasbor';
import { MiniPieChart } from '@/components/shared';

export function PiePembelajaran({ kpi, techNote }: { kpi: KPIData | null; techNote: { disetujui: number; menunggu: number } | null }) {
  const lc = kpi?.learning;
  const lulus = lc?.completedSessions ?? 0;
  const belum = Math.max(0, (lc?.totalSessions ?? 0) - lulus);
  const persen = lulus + belum ? Math.round((lulus / (lulus + belum)) * 100) : 0;
  return (
    <div className="bb-pie-wadah mt-auto">
      <div className="bb-pie-kisi">
        <div className="bb-pie-sel">
          <MiniPieChart title="Quiz" icon="🎯" centerValue={`${persen}%`} centerLabel="lulus" data={[
            { label: 'Lulus', value: lulus, color: 'var(--wd-pai-1, #10b981)' },
            { label: 'Belum lulus', value: belum, color: 'var(--wd-pai-2, #e11d48)' },
          ]} />
        </div>
        {techNote && (
          <div className="bb-pie-sel">
            <MiniPieChart title={`Tech Note ${new Date().getFullYear()}`} icon="📋" data={[
              { label: 'Disetujui', value: techNote.disetujui, color: 'var(--wd-pai-1, #7c3aed)' },
              { label: 'Menunggu', value: techNote.menunggu, color: 'var(--wd-pai-2, #f59e0b)' },
            ]} />
          </div>
        )}
      </div>
    </div>
  );
}
