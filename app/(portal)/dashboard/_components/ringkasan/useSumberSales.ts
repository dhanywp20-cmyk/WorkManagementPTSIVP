'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ingat } from '@/lib/cache-singkat';
import type { SumberSales } from '@/lib/ringkasan-sales';
import type { User } from '../shared';
import { hasMenu } from '../widgets/permissions';

const UMUR = 60_000;
const BATAS_BARIS = 500;
const kosong = { data: [] };

export interface HasilSumberSales { loading: boolean; galat: boolean; sumber: SumberSales }

export function useSumberSales(user: User): HasilSumberSales {
  const [hasil, setHasil] = useState<HasilSumberSales>({ loading: true, galat: false, sumber: { jadwal: [], desain: [], review: [], tiket: [] } });

  useEffect(() => {
    let alive = true;
    const nama = user.full_name ?? '', akun = user.username ?? '';
    const k = (t: string) => `ringkasan-sales:${t}:${user.id}`;
    (async () => {
      try {
        const [jadwal, desain, review, tiket] = await Promise.all([
          hasMenu(user, 'reminder-schedule') ? ingat(k('jadwal'), () => supabase.from('reminders')
            .select('id,batch_id,project_name,category,status,routing_status,assign_name,due_date,due_time,created_at')
            .or(`sales_name.eq.${nama},created_by.eq.${akun}`).not('is_deleted', 'is', true)
            .order('due_date', { ascending: false }).limit(BATAS_BARIS), UMUR) : kosong,
          hasMenu(user, 'request-design-project') ? ingat(k('desain'), () => supabase.from('project_requests')
            .select('id,project_name,status,routing_status,assign_name,ivp_assignee,due_date,created_at')
            .or(`requester_id.eq.${user.id},ivp_assignee.eq.${nama}`).not('is_deleted', 'is', true)
            .order('created_at', { ascending: false }).limit(BATAS_BARIS), UMUR) : kosong,
          hasMenu(user, 'form-bast') ? ingat(k('review'), () => supabase.from('form_reviews')
            .select('id,project_name,review_category,assign_name,created_at')
            .or(`guest_username.eq.${akun},sales_name.eq.${nama}`)
            .order('created_at', { ascending: false }).limit(BATAS_BARIS), UMUR) : kosong,
          hasMenu(user, 'ticket-troubleshooting') ? ingat(k('tiket'), () => supabase.from('tickets')
            .select('id,project_name,issue_case,status,routing_status,assign_name,date,created_at')
            .or(`created_by.eq.${akun},sales_name.eq.${nama}`).not('is_deleted', 'is', true)
            .order('created_at', { ascending: false }).limit(BATAS_BARIS), UMUR) : kosong,
        ]);
        if (!alive) return;
        setHasil({
          loading: false, galat: false,
          sumber: {
            jadwal: (jadwal.data ?? []) as SumberSales['jadwal'],
            desain: (desain.data ?? []) as SumberSales['desain'],
            review: (review.data ?? []) as SumberSales['review'],
            tiket: (tiket.data ?? []) as SumberSales['tiket'],
          },
        });
      } catch {
        if (alive) setHasil(h => ({ ...h, loading: false, galat: true }));
      }
    })();
    return () => { alive = false; };
  }, [user]);

  return hasil;
}
