'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ingat } from '@/lib/cache-singkat';
import { ASSIGNABLE_PTS_TEAMS } from '@/lib/teams';

export type StatusLapor = 'manual' | 'otomatis' | 'kosong';

export interface Anggota {
  id: string; username: string; name: string; reported: boolean; active: number;
  jabatan: string; atasanId: string | null;
  status: StatusLapor; tiket: string[]; jadwal: string[]; jadwalMinggu: number;
  riwayat: StatusLapor[];
}

export interface DaftarTim {
  loading: boolean;
  rows: Anggota[];
  hari: string[];
  minggu: { mulai: string; akhir: string };
  tanggal: string;
}

const UMUR_HARIAN = 60_000;
const URUTAN: Record<StatusLapor, number> = { kosong: 0, otomatis: 1, manual: 2 };

const JAM_GANTI_HARI = 6;
const GESER_KERJA = (7 - JAM_GANTI_HARI) * 3600_000;
const tanggalWIB = (geser = 0) => new Date(Date.now() + GESER_KERJA + geser * 86_400_000).toISOString().slice(0, 10);
const tanggalLog = (iso: string | null) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? new Date(t + 7 * 3600_000).toISOString().slice(0, 10) : '';
};
export const tujuhHariTerakhir = () => Array.from({ length: 7 }, (_, i) => tanggalWIB(i - 6));

export function rentangMinggu(): { mulai: string; akhir: string } {
  const keSenin = (new Date(Date.now() + GESER_KERJA).getUTCDay() + 6) % 7;
  return { mulai: tanggalWIB(-keSenin), akhir: tanggalWIB(6 - keSenin) };
}

const masuk = (peta: Map<string, Set<string>>, kunci: string | null | undefined, isi: string) => {
  if (!kunci) return;
  if (!peta.has(kunci)) peta.set(kunci, new Set());
  peta.get(kunci)!.add(isi);
};

type Log = { ticket_id: string | null; handler_username: string | null; created_at: string | null };

export function useDaftarTim(): DaftarTim {
  const [hasil, setHasil] = useState<DaftarTim>({ loading: true, rows: [], hari: tujuhHariTerakhir(), minggu: rentangMinggu(), tanggal: tanggalWIB() });

  useEffect(() => {
    let alive = true;
    (async () => {
      const today = tanggalWIB();
      const minggu = rentangMinggu();
      const hari = tujuhHariTerakhir();
      const dari = hari[0] < minggu.mulai ? hari[0] : minggu.mulai;
      const awal = new Date(`${hari[0]}T00:00:00+07:00`).toISOString();
      const ujung = new Date(`${today}T23:59:59+07:00`).toISOString();
      try {
        const [{ data: team }, { data: reports }, { data: rems }, { data: logs }, { data: isu }] = await Promise.all([
          ingat('users:team-pts-aktif', () => supabase.from('users').select('id, username, full_name, team_type, jabatan, atasan_id, tanggal_nonaktif').eq('role', 'team')
            .in('team_type', [...ASSIGNABLE_PTS_TEAMS])),
          ingat(`daily-tim:lapor7:${today}`, () => supabase.from('daily_reports').select('user_id, report_date').gte('report_date', hari[0]).lte('report_date', today), UMUR_HARIAN),
          ingat(`daily-tim:jadwal7:${dari}:${minggu.akhir}`, () => supabase.from('reminders').select('assigned_to, due_date, status, project_name')
            .gte('due_date', dari).lte('due_date', minggu.akhir).neq('status', 'cancelled'), UMUR_HARIAN),
          ingat(`daily-tim:tiket7:${today}`, () => supabase.from('activity_logs').select('ticket_id, handler_username, created_at').gte('created_at', awal).lte('created_at', ujung), UMUR_HARIAN),
          ingat(`daily-tim:isu7:${today}`, () => supabase.from('ticket_issue_logs').select('ticket_id, handler_username, created_at').gte('created_at', awal).lte('created_at', ujung), UMUR_HARIAN),
        ]);

        const semuaLog = [...((logs ?? []) as Log[]), ...((isu ?? []) as Log[])].filter(l => l.ticket_id);
        const logHariIni = semuaLog.filter(l => tanggalLog(l.created_at) === today);
        const idTiket = Array.from(new Set(logHariIni.map(l => l.ticket_id as string))).sort();
        const namaTiket: Record<string, string> = {};
        if (idTiket.length) {
          const { data: tk } = await ingat(`daily-tim:nama:${idTiket.join(',')}`, () => supabase.from('tickets').select('id, project_name').in('id', idTiket), UMUR_HARIAN);
          (tk ?? []).forEach((t) => { namaTiket[t.id] = t.project_name ?? 'Tiket'; });
        }
        const tiketBy = new Map<string, Set<string>>();
        logHariIni.forEach(l => masuk(tiketBy, l.handler_username, namaTiket[l.ticket_id as string] ?? 'Tiket'));
        const sibuk = new Set<string>();
        semuaLog.forEach(l => { if (l.handler_username) sibuk.add(`${l.handler_username}|${tanggalLog(l.created_at)}`); });

        const jadwalBy: Record<string, string[]> = {};
        const activeBy: Record<string, number> = {};
        const mingguBy: Record<string, number> = {};
        (rems ?? []).forEach((r) => {
          if (!r.assigned_to) return;
          sibuk.add(`${r.assigned_to}|${r.due_date}`);
          if (r.due_date < minggu.mulai) return;
          mingguBy[r.assigned_to] = (mingguBy[r.assigned_to] ?? 0) + 1;
          if (r.due_date !== today) return;
          (jadwalBy[r.assigned_to] ??= []).push(r.project_name || 'Jadwal');
          if (r.status !== 'done') activeBy[r.assigned_to] = (activeBy[r.assigned_to] ?? 0) + 1;
        });

        const lapor = new Set((reports ?? []).map((r) => `${r.user_id}|${r.report_date}`));
        const rows: Anggota[] = (team ?? [])
          .filter((m) => !m.tanggal_nonaktif || m.tanggal_nonaktif > today)
          .map((m): Anggota => {
            const username = (m.username as string) ?? '';
            const tiket = Array.from(tiketBy.get(username) ?? []);
            const jadwal = jadwalBy[username] ?? [];
            const riwayat = hari.map((t): StatusLapor => lapor.has(`${m.id}|${t}`) ? 'manual' : sibuk.has(`${username}|${t}`) ? 'otomatis' : 'kosong');
            const status = riwayat[riwayat.length - 1];
            return {
              id: m.id as string, username, name: m.full_name as string, reported: status === 'manual',
              active: activeBy[username] ?? 0, jabatan: (m.jabatan as string) ?? '', atasanId: (m.atasan_id as string) ?? null,
              status, tiket, jadwal, jadwalMinggu: mingguBy[username] ?? 0, riwayat,
            };
          })
          .sort((a: Anggota, b: Anggota) => URUTAN[a.status] - URUTAN[b.status] || b.active - a.active);

        if (alive) setHasil({ loading: false, rows, hari, minggu, tanggal: today });
      } catch {
        if (alive) setHasil(h => ({ ...h, loading: false }));
      }
    })();
    return () => { alive = false; };
  }, []);

  return hasil;
}
