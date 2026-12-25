'use client';

import { formatPoin } from '@/components/kuis-live/Tema';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface TahapPapanSkorProps {
  h: KeadaanHost;
}

export function TahapPapanSkor({ h }: TahapPapanSkorProps) {
  return (
    <div className="m-auto w-full max-w-3xl space-y-5">
      <style>{'@keyframes kuis-geser{0%{transform:translateX(-40px);opacity:0}100%{transform:none;opacity:1}}'}</style>
      <p className="text-center text-[44px] font-black drop-shadow-sm">Papan Skor</p>
      <ol className="space-y-3">
        {(h.papan ?? []).slice(0, 5).map((b, i) => (
          <li key={b.peserta_id} className="flex items-center gap-4 rounded-2xl bg-white text-slate-900 px-5 py-3.5 shadow-xl animate-[kuis-geser_.4s_ease-out_both]"
            style={{ animationDelay: `${i * 80}ms` }}>
            <span className="w-9 text-center text-[24px] font-black tabular-nums">{b.peringkat}</span>
            <span className="flex-1 min-w-0 truncate text-[22px] font-extrabold">{b.nama}</span>
            <span className="text-[22px] font-black tabular-nums">{formatPoin(b.poin)}</span>
          </li>
        ))}
      </ol>
      {(h.papan ?? []).length === 0 && <p className="text-center text-[16px] font-bold text-white/80">Belum ada pemain.</p>}
    </div>
  );
}
