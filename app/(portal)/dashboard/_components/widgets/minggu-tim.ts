'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { ingat, UMUR_RUJUKAN } from '@/lib/umum/cache-singkat';
import { hariDariSenin, type DataMinggu } from '@/lib/kpi/kinerja-tim';
import { UMUR_HARIAN, ambilJadwalMinggu, rentangMinggu, tanggalWIB } from './daftar-tim';

export interface MingguTim extends DataMinggu { loading: boolean; mulai: string; akhir: string }

type Log = { ticket_id: string | null; handler_username: string | null; created_at: string | null };

const tanggalLog = (iso: string | null) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? new Date(t + 7 * 3600_000).toISOString().slice(0, 10) : '';
};

const kosong = <T,>() => Promise.resolve({ data: [] as T[] });
const tanpaData = (mulai: string, akhir: string): MingguTim => ({ loading: true, mulai, akhir, hari: hariDariSenin(mulai), jadwalPer: {}, lapor: [], aktif: [] });

export function useMingguTim(geser: number): MingguTim {
  const { mulai, akhir } = rentangMinggu(geser);
  const [hasil, setHasil] = useState<MingguTim | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const today = tanggalWIB();
      const sudahLewat = akhir < today;
      const sampai = sudahLewat ? akhir : today;
      const adaData = mulai <= today;
      const umur = sudahLewat ? UMUR_RUJUKAN : UMUR_HARIAN;
      const dariIso = new Date(`${mulai}T00:00:00+07:00`).toISOString();
      const sampaiIso = new Date(`${sampai}T23:59:59+07:00`).toISOString();
      try {
        const [{ data: rems }, { data: lap }, { data: logs }, { data: isu }] = await Promise.all([
          ambilJadwalMinggu(mulai, akhir, umur),
          adaData ? ingat(`kinerja:lapor:${mulai}:${sampai}`, () => supabase.from('daily_reports').select('user_id, report_date').gte('report_date', mulai).lte('report_date', sampai), umur)
            : kosong<{ user_id: string | null; report_date: string }>(),
          adaData ? ingat(`kinerja:tiket:${mulai}:${sampai}`, () => supabase.from('activity_logs').select('ticket_id, handler_username, created_at').gte('created_at', dariIso).lte('created_at', sampaiIso), umur)
            : kosong<Log>(),
          adaData ? ingat(`kinerja:isu:${mulai}:${sampai}`, () => supabase.from('ticket_issue_logs').select('ticket_id, handler_username, created_at').gte('created_at', dariIso).lte('created_at', sampaiIso), umur)
            : kosong<Log>(),
        ]);
        const jadwalPer: Record<string, string[]> = {};
        const aktif = new Set<string>();
        const batchTercatat = new Set<string>();
        [...(rems ?? [])].sort((a, b) => a.due_date.localeCompare(b.due_date)).forEach((r) => {
          if (!r.assigned_to) return;
          const kb = r.batch_id ? `${r.assigned_to}|${r.batch_id}` : '';
          if (!kb || !batchTercatat.has(kb)) (jadwalPer[r.assigned_to] ??= []).push(r.project_name || 'Jadwal');
          if (kb) batchTercatat.add(kb);
          aktif.add(`${r.assigned_to}|${r.due_date}`);
        });
        [...((logs ?? []) as Log[]), ...((isu ?? []) as Log[])].forEach((l) => {
          if (l.ticket_id && l.handler_username) aktif.add(`${l.handler_username}|${tanggalLog(l.created_at)}`);
        });
        const lapor = (lap ?? []).map((r) => `${r.user_id}|${r.report_date}`);
        if (alive) setHasil({ loading: false, mulai, akhir, hari: hariDariSenin(mulai), jadwalPer, lapor, aktif: Array.from(aktif) });
      } catch {
        if (alive) setHasil({ ...tanpaData(mulai, akhir), loading: false });
      }
    })();
    return () => { alive = false; };
  }, [mulai, akhir]);

  return hasil && hasil.mulai === mulai ? hasil : tanpaData(mulai, akhir);
}
