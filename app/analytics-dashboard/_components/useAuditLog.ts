'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { STATUS_AUDIT, gabungAudit, kataAudit, modulAudit, MODUL_AUDIT } from './daftar-audit';
import type { AuditRow } from './tipe';

const LANGKAH = 300;
const TUNGGU_KETIK_MS = 400;
const SEMUA = 'All';
const TANPA_WAKTU = new Date(0).toISOString();

export interface SaringanAudit { modul: string; aksi: string; kata: string }

const cocok = (kolom: string[], kata: string) => kolom.map(k => `${k}.ilike."%${kata}%"`).join(',');

async function dariAuditTrail(s: SaringanAudit, batas: number): Promise<AuditRow[]> {
  let q = supabase.from('audit_trail').select('id,user_name,action,module,target_name,old_value,new_value,notes,created_at');
  const modul = MODUL_AUDIT.find(m => m.kunci === s.modul);
  if (modul) q = q.in('module', modul.nilai);
  if (STATUS_AUDIT.includes(s.aksi)) q = q.eq('new_value', s.aksi);
  else if (s.aksi !== SEMUA) q = q.eq('action', s.aksi);
  if (s.kata) q = q.or(cocok(['user_name', 'target_name', 'module', 'action', 'notes'], s.kata));
  const { data, error } = await q.order('created_at', { ascending: false }).limit(batas);
  if (error) throw error;
  return (data ?? []).map(r => ({
    id: r.id, user_name: r.user_name ?? '—', action: r.action ?? '—', module: r.module ?? '—', target_name: r.target_name ?? null,
    old_value: r.old_value ?? null, new_value: r.new_value ?? null, notes: r.notes ?? null, created_at: r.created_at ?? TANPA_WAKTU, source: 'audit_trail',
  }));
}

async function dariAktivitasTiket(s: SaringanAudit, batas: number): Promise<AuditRow[]> {
  const modulTiket = s.modul === SEMUA || modulAudit('ticket')?.kunci === s.modul;
  if (!modulTiket || (s.aksi !== SEMUA && !STATUS_AUDIT.includes(s.aksi))) return [];
  let q = supabase.from('activity_logs').select('id,handler_name,action_taken,new_status,notes,created_at,ticket_id,tickets(project_name)');
  if (s.aksi !== SEMUA) q = q.eq('new_status', s.aksi);
  if (s.kata) q = q.or(cocok(['handler_name', 'action_taken', 'new_status', 'notes'], s.kata));
  const { data, error } = await q.order('created_at', { ascending: false }).limit(batas);
  if (error) throw error;
  return (data ?? []).map(r => {
    const tiket = [r.tickets ?? []].flat()[0] as { project_name?: string | null } | undefined;
    return {
      id: r.id, user_name: r.handler_name || '—', action: String(r.new_status ?? '').trim() || 'update', module: 'ticket',
      target_name: tiket?.project_name ?? (r.ticket_id ? `Tiket #${String(r.ticket_id).slice(0, 8)}` : null), old_value: null, new_value: null,
      notes: [r.action_taken, r.notes].map(v => String(v ?? '').trim()).filter(Boolean).join(' · ') || null,
      created_at: r.created_at ?? TANPA_WAKTU, source: 'activity_logs',
    };
  });
}

export function useAuditLog(aktif: boolean) {
  const [modul, setModul] = useState(SEMUA);
  const [aksi, setAksi] = useState(SEMUA);
  const [cari, setCari] = useState('');
  const [kata, setKata] = useState('');
  const [batas, setBatas] = useState(LANGKAH);
  const [halaman, setHalaman] = useState(0);
  const [baris, setBaris] = useState<AuditRow[]>([]);
  const [adaLagi, setAdaLagi] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);
  const [putaran, setPutaran] = useState(0);

  useEffect(() => {
    const jam = setTimeout(() => { setKata(kataAudit(cari)); setHalaman(0); }, TUNGGU_KETIK_MS);
    return () => clearTimeout(jam);
  }, [cari]);

  useEffect(() => {
    if (!aktif) return;
    let batal = false;
    (async () => {
      setMemuat(true);
      try {
        const saringan = { modul, aksi, kata };
        const hasil = gabungAudit(await Promise.all([dariAuditTrail(saringan, batas), dariAktivitasTiket(saringan, batas)]), batas);
        if (batal) return;
        setBaris(hasil.baris);
        setAdaLagi(hasil.adaLagi);
        setGagal(false);
      } catch (e) {
        console.error('[audit]', e);
        if (!batal) { setBaris([]); setAdaLagi(false); setGagal(true); }
      }
      if (!batal) setMemuat(false);
    })();
    return () => { batal = true; };
  }, [aktif, modul, aksi, kata, batas, putaran]);

  const muatUlang = useCallback(() => setPutaran(n => n + 1), []);
  const saring = (ubah: () => void) => { ubah(); setHalaman(0); setBatas(LANGKAH); };
  return {
    modul, aksi, cari, halaman, baris, adaLagi, memuat, gagal, setCari, setHalaman, muatUlang,
    pilihModul: (m: string) => saring(() => setModul(m)),
    pilihAksi: (a: string) => saring(() => setAksi(a)),
    muatLagi: () => setBatas(n => n + LANGKAH),
  };
}

export type AuditLog = ReturnType<typeof useAuditLog>;
