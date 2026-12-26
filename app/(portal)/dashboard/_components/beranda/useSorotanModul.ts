'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { statDari } from '@/lib/checklist/inti';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { hasMenu } from '../widgets/permissions';
import { modulBoleh } from '@/lib/lisensi/klien';
import { hitungRequestSalesTertunda, requestSalesTerlama } from '@/lib/jadwal/hitung-request';
import { bolehPerbandingan } from '@/lib/perbandingan/inti';
import { alatAvBoleh } from '@/lib/lisensi/klien';
import { ingat, lupakan } from '@/lib/umum/cache-singkat';
import { semuaBaris } from '@/lib/umum/semua-baris';
import { useSegarBerkala } from '@/lib/umum/useSegarBerkala';
import { msStempel } from '@/lib/tiket/tenggat';
import type { User } from '../shared';
import { tanggalLokal } from './periode';
import type { BarisDesain } from './desain';

export interface BarisProyek { id: string; nama: string; target: string; lewat: boolean; kendala: number; persen: number }
export interface BarisAntrean { kunci: string; label: string; jumlah: number; menu: string; url?: string; detail?: string; mendesak?: boolean }
export interface BarisMenunggu { id: string; nama: string; jenis: string; hari: number; url: string }
export interface BarisUnit { id: string; barang: string; proyek: string; pic: string; hariLewat: number; kembali: string }
export interface NilaiReview { label: string; rata: number; jumlah: number }
export interface RingkasReview { rata: number; jumlah: number; terendahNama: string; terendahNilai: number; rincian: NilaiReview[] }

export interface SorotanModul {
  loading: boolean;
  proyek: BarisProyek[] | null;
  antrean: BarisAntrean[];
  menunggu: BarisMenunggu[];
  unit: { total: number; lewat: number; tanpaTanggal: number; daftar: BarisUnit[] } | null;
  review: RingkasReview | null;
  reviewBelum: { belum: number; total: number } | null;
  techNote: { menunggu: number; disetujui: number } | null;
  desain: BarisDesain[] | null;
  gagal: string[];
}

const KOSONG: SorotanModul = { loading: true, proyek: [], antrean: [], menunggu: [], unit: null, review: null, reviewBelum: null, techNote: null, desain: null, gagal: [] };
const PROYEK_TAMPIL = 5;
const MENUNGGU_TAMPIL = 3;

const tglPendek = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const umurHari = (stempel: string | null) => (stempel ? Math.max(0, Math.floor((Date.now() - msStempel(stempel)) / 86_400_000)) : 0);

async function muatProyek(): Promise<BarisProyek[]> {
  const kini = tanggalLokal(new Date());
  const { data: proyek, error } = await supabase.from('checklist_proyek')
    .select('id, nama, target_date, status').neq('status', 'done')
    .order('target_date', { ascending: true, nullsFirst: false }).limit(PROYEK_TAMPIL);
  if (error) throw error;
  if (!proyek?.length) return [];
  const daftar = await supabase.from('checklist_daftar').select('id, proyek_id').in('proyek_id', proyek.map(p => p.id));
  if (daftar.error) throw daftar.error;
  const idDaftar = (daftar.data ?? []).map(d => d.id);
  const items = idDaftar.length
    ? await semuaBaris<{ daftar_id: string; selesai: boolean; kendala: boolean }>((dari, sampai) =>
      supabase.from('checklist_item').select('daftar_id, selesai, kendala').in('daftar_id', idDaftar).order('id').range(dari, sampai))
    : [];
  const milik = new Map((daftar.data ?? []).map(d => [d.id, d.proyek_id]));
  return proyek.map(p => {
    const stat = statDari(items.filter(i => milik.get(i.daftar_id) === p.id));
    return {
      id: p.id, nama: p.nama, kendala: stat.kendala,
      target: p.target_date ? tglPendek(p.target_date) : '—', lewat: !!p.target_date && p.target_date < kini,
      persen: stat.total ? Math.round((stat.selesai / stat.total) * 100) : 0,
    };
  });
}

async function hitung(kueri: PromiseLike<{ count: number | null; error: unknown }>): Promise<number | null> {
  try {
    const { count, error } = await kueri;
    return error ? null : (count ?? 0);
  } catch {
    return null;
  }
}

async function muatUnit(): Promise<SorotanModul['unit']> {
  const kini = tanggalLokal(new Date());
  const keluar = (kolom: string, opsi: { count: 'exact'; head?: boolean }) => supabase.from('movement_logs').select(kolom, opsi)
    .eq('status_barang', 'Keluar').eq('return_confirmed', false).not('is_deleted', 'is', true);
  const [bertanggal, lewat, tanpaTanggal] = await Promise.all([
    keluar('id, type_barang, project_name, nama_pts, expected_return_date', { count: 'exact' })
      .not('expected_return_date', 'is', null).order('expected_return_date', { ascending: true }).limit(4),
    hitung(keluar('id', { count: 'exact', head: true }).lt('expected_return_date', kini)),
    hitung(keluar('id', { count: 'exact', head: true }).is('expected_return_date', null)),
  ]);
  if (bertanggal.error || lewat === null || tanpaTanggal === null) return null;
  const baris = (bertanggal.data ?? []) as unknown as { id: string; type_barang: string | null; project_name: string | null; nama_pts: string | null; expected_return_date: string }[];
  return {
    total: bertanggal.count ?? baris.length,
    lewat, tanpaTanggal,
    daftar: baris.map(b => ({
      id: b.id, barang: b.type_barang || 'Unit', proyek: b.project_name || '—', pic: b.nama_pts || '—',
      kembali: tglPendek(b.expected_return_date),
      hariLewat: Math.round((new Date(`${kini}T00:00:00`).getTime() - new Date(`${b.expected_return_date}T00:00:00`).getTime()) / 86_400_000),
    })),
  };
}

const NILAI_REVIEW = [
  { kolom: 'grade_product_knowledge', label: 'Demo: penguasaan produk' },
  { kolom: 'grade_training_customer', label: 'Training customer' },
  { kolom: 'grade_product_knowledge_bast', label: 'BAST: penguasaan produk' },
] as const;

const rataRata = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0);

async function muatReview(): Promise<RingkasReview | null> {
  const { data, error } = await supabase.from('form_reviews')
    .select('project_name, grade_product_knowledge, grade_training_customer, grade_product_knowledge_bast')
    .order('created_at', { ascending: false }).limit(30);
  if (error) return null;
  const baris = data ?? [];
  const terisi = (g: number | null): g is number => typeof g === 'number' && g > 0;
  const nilai = baris.map(r => ({ nama: String(r.project_name ?? '—'), skor: rataRata(NILAI_REVIEW.map(n => r[n.kolom]).filter(terisi)) })).filter(n => n.skor > 0);
  const rincian = NILAI_REVIEW.map(n => { const skor = baris.map(r => r[n.kolom]).filter(terisi); return { label: n.label, rata: rataRata(skor), jumlah: skor.length }; }).filter(r => r.jumlah > 0);
  if (!nilai.length) return { rata: 0, jumlah: 0, terendahNama: '', terendahNilai: 0, rincian: [] };
  const terendah = nilai.reduce((a, b) => (b.skor < a.skor ? b : a));
  return { rata: rataRata(nilai.map(n => n.skor)), jumlah: nilai.length, terendahNama: terendah.nama, terendahNilai: terendah.skor, rincian };
}

async function muatReviewBelum(): Promise<SorotanModul['reviewBelum']> {
  const semua = () => supabase.from('form_reviews').select('id', { count: 'exact', head: true });
  const [total, belum] = await Promise.all([
    hitung(semua()),
    hitung(NILAI_REVIEW.reduce((q, n) => q.is(n.kolom, null), semua())),
  ]);
  return total === null || belum === null ? null : { belum, total };
}

function muatTiket(namaHandler: string | null): Promise<number | null> {
  const q = supabase.from('tickets').select('id', { count: 'exact', head: true }).not('is_deleted', 'is', true)
    .not('status', 'in', '("Solved","Cancelled","Rejected")');
  return hitung(namaHandler ? q.eq('assign_name', namaHandler) : q);
}

async function muatDesain(): Promise<BarisDesain[]> {
  const baris = await semuaBaris<{ id: string; project_name: string | null; status: string | null; created_at: string | null; due_date: string | null; assign_name: string | null }>((dari, sampai) =>
    supabase.from('project_requests').select('id, project_name, status, created_at, due_date, assign_name')
      .not('is_deleted', 'is', true).order('created_at', { ascending: false }).order('id').range(dari, sampai));
  return baris.map(r => ({
    id: r.id, nama: r.project_name || 'Tanpa nama proyek', status: r.status ?? 'pending',
    dibuat: r.created_at ? tanggalLokal(new Date(msStempel(r.created_at))) : '', tenggat: r.due_date, pic: r.assign_name ?? '',
  }));
}

async function hitungPerbandingan(): Promise<number | null> {
  try {
    const r = await fetch('/api/tools-team/perbandingan/pengajuan?hitung=1', { credentials: 'include', cache: 'no-store' });
    if (!r.ok) return null;
    const j = await r.json() as { menunggu?: number | null };
    return typeof j.menunggu === 'number' ? j.menunggu : null;
  } catch {
    return null;
  }
}

function susunMenunggu(jadwal: Awaited<ReturnType<typeof requestSalesTerlama>>, desain: BarisDesain[] | null): BarisMenunggu[] {
  return [
    ...jadwal.map(r => ({ id: r.id, nama: r.project_name || 'Tanpa nama proyek', jenis: 'Request jadwal', hari: umurHari(r.created_at), url: `/reminder-schedule?open=${r.id}` })),
    ...(desain ?? []).filter(d => d.status === 'pending').map(d => ({ id: d.id, nama: d.nama, jenis: 'Request design', hari: umurHari(d.dibuat), url: `/form-require-project?open=${d.id}` })),
  ].sort((a, b) => b.hari - a.hari).slice(0, MENUNGGU_TAMPIL);
}

async function muatSorotan(user: User): Promise<SorotanModul> {
  const boleh = (menu: string) => modulBoleh(menu) && (hasFullAccess(user) || hasMenu(user, menu));
  const pengelola = hasFullAccess(user) || ['admin', 'superadmin'].includes((user.role ?? '').toLowerCase());
  const kelola = (menu: string) => pengelola && modulBoleh(menu);
  const awalTahun = new Date(new Date().getFullYear(), 0, 1).toISOString();
  const tim = !pengelola && (user.role ?? '').toLowerCase() === 'team';
  const catatan = () => supabase.from('tech_notes').select('id', { count: 'exact', head: true });
  const gagal: string[] = [];
  const bagian = async <T,>(nama: string, janji: PromiseLike<T | null>): Promise<T | null> => {
    const hasil = await Promise.resolve(janji).catch(() => null);
    if (hasil === null && !gagal.includes(nama)) gagal.push(nama);
    return hasil;
  };

  const [proyek, jadwal, jadwalTerlama, desain, approvalNote, disetujuiNote, koreksi, akun, unit, review, tiket, revisiNote, banding, daftarDesain, reviewBelum] = await Promise.all([
    boleh('project-progress') ? bagian('Project Progress', muatProyek()) : [],
    kelola('reminder-schedule') ? bagian('Request jadwal', hitungRequestSalesTertunda()) : null,
    kelola('reminder-schedule') ? bagian('Request jadwal', requestSalesTerlama(MENUNGGU_TAMPIL)) : null,
    kelola('request-design-project') ? bagian('Request Design', hitung(supabase.from('project_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending').not('is_deleted', 'is', true))) : null,
    kelola('tech-note') ? bagian('Tech Note', hitung(catatan().eq('status', 'pending'))) : null,
    boleh('tech-note') ? bagian('Tech Note', hitung(catatan().eq('status', 'approved').gte('reviewed_at', awalTahun))) : null,
    kelola('learning-center') ? bagian('Learning Center', hitung(supabase.from('lc_quiz_attempts').select('id', { count: 'exact', head: true }).eq('is_submitted', true).eq('grading_status', 'pending_review'))) : null,
    pengelola ? bagian('Akun baru', hitung(supabase.from('users').select('id', { count: 'exact', head: true }).eq('team_type', 'Pending Approval'))) : null,
    boleh('unit-movement') ? bagian('Unit Movement', muatUnit()) : null,
    boleh('form-bast') ? bagian('Form BAST & Demo', muatReview()) : null,
    boleh('ticket-troubleshooting') ? bagian('Tiket', muatTiket(tim ? user.full_name : null)) : null,
    tim && boleh('tech-note') ? bagian('Tech Note', hitung(catatan().eq('author_id', user.id).eq('status', 'revision'))) : null,
    modulBoleh('tools-team') && alatAvBoleh('banding') && bolehPerbandingan(user) ? hitungPerbandingan() : null,
    boleh('request-design-project') ? bagian('Request Design', muatDesain()) : null,
    boleh('form-bast') ? bagian('Form BAST & Demo', muatReviewBelum()) : null,
  ]);

  const antrean = ([
    { kunci: 'tiket', label: tim ? 'Ticket saya terbuka' : 'Ticket terbuka', jumlah: tiket, menu: 'ticket-troubleshooting' },
    { kunci: 'jadwal', label: 'Request jadwal belum di-assign', jumlah: jadwal, menu: 'reminder-schedule' },
    { kunci: 'desain', label: 'Request Design menunggu', jumlah: desain, menu: 'request-design-project' },
    { kunci: 'note', label: 'Tech Note perlu review', jumlah: approvalNote, menu: 'tech-note' },
    { kunci: 'revisi-note', label: 'Tech Note saya perlu revisi', jumlah: revisiNote, menu: 'tech-note' },
    { kunci: 'banding', label: 'Perbandingan perlu verifikasi', jumlah: banding, menu: 'tools-team' },
    { kunci: 'koreksi', label: 'Jawaban quiz perlu dikoreksi', jumlah: koreksi, menu: 'learning-center' },
    { kunci: 'akun', label: 'Akun baru menunggu aktivasi', jumlah: akun, menu: '', url: 'admin:userManagement' },
  ] as (Omit<BarisAntrean, 'jumlah'> & { jumlah: number | null })[]).filter((a): a is BarisAntrean => a.jumlah !== null);

  return {
    loading: false, proyek, antrean, unit, review, reviewBelum, desain: daftarDesain, gagal,
    menunggu: pengelola ? susunMenunggu(jadwalTerlama ?? [], daftarDesain) : [],
    techNote: disetujuiNote === null ? null : { menunggu: approvalNote ?? 0, disetujui: disetujuiNote },
  };
}

export function useSorotanModul(user: User): SorotanModul & { muatUlang: () => void } {
  const [hasil, setHasil] = useState<SorotanModul>(KOSONG);
  const { putaran, segarkan } = useSegarBerkala();
  const kunci = JSON.stringify([user.id, user.role, user.allowed_menus, user.access_level]);

  useEffect(() => {
    let alive = true;
    const muat = () => muatSorotan(user);
    ingat(`sorotan:${kunci}`, muat, 60_000).then(h => { if (alive) setHasil(h); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, putaran]);

  return { ...hasil, muatUlang: () => { lupakan('sorotan:'); segarkan(); } };
}
