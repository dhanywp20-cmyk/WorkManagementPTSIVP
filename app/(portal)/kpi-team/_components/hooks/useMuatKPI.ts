'use client';

import { useCallback, useState } from 'react';
import { monthStart } from '../dasbor/BantuDasbor';
import { susunKpi, type DataMentahKpi } from '../dasbor/susun-kpi';
import { lingkupSaya, namaKelompokPTS } from '@/lib/kelompok/inti';
import { rentangPiket, type BarisPiketMinggu } from '@/lib/piket/minggu';
import { supabase } from '@/lib/supabase/klien';
import { ingat } from '@/lib/umum/cache-singkat';
import { semuaBaris } from '@/lib/umum/semua-baris';
import type { PenggunaPortal as User } from '@/lib/pengguna/tipe';
import type { KPIData, Scope } from '../dasbor/TipeDasbor';

export interface MuatKPIKonteks {
  currentUser: User;
  scope: Scope;
  scopeReady: boolean;
}

const KOLOM_TIKET = 'id,project_name,status,assign_name,sales_division,date,created_at,product,'
  + 'activity_logs(new_status,created_at),overdue_settings(ticket_id,due_date,due_hours,created_at)';
const KOLOM_JADWAL = 'id,project_name,assign_name,assigned_to,status,category,due_date,due_time,product,batch_id';
const KOLOM_PIKET = 'id,day_date,pic,pic_ivp_id,pic_ivp_name,pic_ump_id,pic_ump_name,pic_mvi_id,pic_mvi_name,piket_tamu_detail(id)';

async function namaDiLuarLingkup(user: User): Promise<Set<string>> {
  const lain = namaKelompokPTS().filter(t => !lingkupSaya(user.id).includes(t));
  if (!lain.length) return new Set();
  const { data, error } = await supabase.from('users').select('full_name').in('team_type', lain);
  if (error) throw error;
  return new Set((data ?? []).map(u => u.full_name).filter(Boolean));
}

function muatTiket(scope: Scope) {
  return semuaBaris<DataMentahKpi['tiket'][number]>((dari, sampai) => {
    const q = supabase.from('tickets').select(KOLOM_TIKET).not('is_deleted', 'is', true).order('id').range(dari, sampai);
    return scope.kind === 'pts_sup' ? q.in('assign_name', scope.ptsMemberNames ?? []) : q;
  });
}

function muatJadwal(scope: Scope) {
  return semuaBaris<DataMentahKpi['jadwal'][number]>((dari, sampai) => {
    const q = supabase.from('reminders').select(KOLOM_JADWAL).order('id').range(dari, sampai);
    return scope.kind === 'pts_sup' ? q.in('assign_name', scope.ptsMemberNames ?? []) : q;
  });
}

function muatQuiz(user: User, scope: Scope) {
  return semuaBaris<DataMentahKpi['quiz'][number]>((dari, sampai) => {
    const q = supabase.from('lc_quiz_attempts').select('user_id,score,passed').eq('is_submitted', true).neq('grading_status', 'pending_review').order('id').range(dari, sampai);
    return scope.kind === 'admin' ? q : q.eq('user_id', user.id);
  });
}

async function muatPiket(): Promise<Pick<DataMentahKpi, 'piketMinggu' | 'libur'>> {
  const { mulai, akhir } = rentangPiket();
  const [piket, libur] = await Promise.all([
    supabase.from('piket_schedules').select(KOLOM_PIKET).gte('day_date', mulai).lte('day_date', akhir),
    supabase.from('picket_holidays').select('date').gte('date', mulai).lte('date', akhir),
  ]);
  if (piket.error) throw piket.error;
  if (libur.error) throw libur.error;
  return { piketMinggu: (piket.data ?? []) as unknown as BarisPiketMinggu[], libur: libur.data ?? [] };
}

const muatUnit = () => semuaBaris<DataMentahKpi['unit'][number]>((dari, sampai) =>
  supabase.from('movement_logs').select('status_barang,nama_pts').not('is_deleted', 'is', true).gte('tanggal', monthStart()).order('id').range(dari, sampai));

const muatPengguna = () => semuaBaris<DataMentahKpi['pengguna'][number]>((dari, sampai) => supabase.from('users').select('role').order('id').range(dari, sampai));

export function useMuatKPI({ currentUser, scope, scopeReady }: MuatKPIKonteks) {
  const [kpi, setKpi] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [gagal, setGagal] = useState<string[]>([]);

  const fetchKPI = useCallback(async () => {
    if (!scopeReady || scope.kind === 'none') { setLoading(false); return; }
    setLoading(true);
    const tidakTermuat: string[] = [];
    const bagian = async <T,>(nama: string, muat: Promise<T>, cadangan: T): Promise<T> => {
      try { return await muat; } catch (e) { console.error(`[dashboard] ${nama}`, e); tidakTermuat.push(nama); return cadangan; }
    };
    const [luar, tiket, jadwal, piket, unit, pengguna, quiz] = await Promise.all([
      bagian('Tim', scope.kind === 'admin' ? ingat(`kpi:luar-lingkup:${currentUser.id}`, () => namaDiLuarLingkup(currentUser)) : Promise.resolve(new Set<string>()), null),
      bagian('Tiket', muatTiket(scope), null),
      bagian('Jadwal', muatJadwal(scope), null),
      bagian('Piket', muatPiket(), { piketMinggu: [], libur: [] }),
      bagian('Unit Movement', muatUnit(), []),
      bagian('Pengguna', scope.kind === 'admin' ? muatPengguna() : Promise.resolve([]), []),
      bagian('Quiz', muatQuiz(currentUser, scope), []),
    ]);
    if (luar && tiket && jadwal) {
      const dalamLingkup = (r: { assign_name: string | null }) => !r.assign_name || !luar.has(r.assign_name);
      setKpi(susunKpi({ scope, tiket: tiket.filter(dalamLingkup), jadwal: jadwal.filter(dalamLingkup), ...piket, unit, pengguna, quiz }));
    }
    setGagal(tidakTermuat);
    setLoading(false);
  }, [scope, scopeReady, currentUser]);

  return { kpi, loading, gagal, fetchKPI };
}
