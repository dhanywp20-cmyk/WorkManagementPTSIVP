'use client';

import { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import type { ConfirmState } from '@/components';
import { appBaseUrl } from '@/lib/sistem/app-url';
import { supabase } from '@/lib/supabase/klien';
import { getSession } from '@/lib/auth/sesi';
import { logAudit } from '@/lib/audit/catat';
import type { Pengaturan } from './kode-acara';
import type { User } from '../shared';

export function useKodeAcara() {
  const [form, setForm] = useState<Pengaturan | null>(null);
  const [awal, setAwal] = useState<Pengaturan | null>(null);
  const [muat, setMuat] = useState(true);
  const [simpan, setSimpan] = useState(false);
  const [pesan, setPesan] = useState<{ tipe: 'ok' | 'galat'; teks: string } | null>(null);
  const [lihatKode, setLihatKode] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [menghapus, setMenghapus] = useState<string | null>(null);
  const [asalUrl, setAsalUrl] = useState('');
  const [gambarQr, setGambarQr] = useState<string | null>(null);
  const [disalin, setDisalin] = useState(false);
  useEffect(() => { setAsalUrl(appBaseUrl()); }, []);

  const ambil = useCallback(async () => {
    setMuat(true);
    try {
      const res = await fetch('/api/admin/kode-acara', { credentials: 'include' });
      const isi = await res.json();
      if (!res.ok) { setPesan({ tipe: 'galat', teks: isi.error ?? 'Gagal memuat pengaturan.' }); return; }
      setForm(isi); setAwal(isi);
    } catch {
      setPesan({ tipe: 'galat', teks: 'Gagal menghubungi server.' });
    } finally { setMuat(false); }
  }, []);
  useEffect(() => { ambil(); }, [ambil]);

  const berubah = form && awal && (
    form.aktif !== awal.aktif || form.kode !== awal.kode || form.berlakuSampai !== awal.berlakuSampai
  );

  const linkDaftar = asalUrl && awal?.kode?.trim()
    ? `${asalUrl}/dashboard?kode=${encodeURIComponent(awal.kode.trim())}`
    : '';

  useEffect(() => {
    if (!linkDaftar) { setGambarQr(null); return; }
    let batal = false;
    QRCode.toDataURL(linkDaftar, { width: 240, margin: 1, color: { dark: '#312E81', light: '#FFFFFF' } })
      .then(url => { if (!batal) setGambarQr(url); })
      .catch(() => { if (!batal) setGambarQr(null); });
    return () => { batal = true; };
  }, [linkDaftar]);

  const salinLink = async () => {
    try {
      await navigator.clipboard.writeText(linkDaftar);
      setDisalin(true);
      window.setTimeout(() => setDisalin(false), 2000);
    } catch {
      setPesan({ tipe: 'galat', teks: 'Gagal menyalin link. Salin manual dari kotak di atas.' });
    }
  };

  const kirim = async () => {
    if (!form) return;
    setSimpan(true); setPesan(null);
    try {
      const res = await fetch('/api/admin/kode-acara', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ aktif: form.aktif, kode: form.kode.trim(), berlakuSampai: form.berlakuSampai }),
      });
      const isi = await res.json();
      if (!res.ok) { setPesan({ tipe: 'galat', teks: isi.error ?? 'Gagal menyimpan.' }); return; }
      const baru = { ...form, kode: form.kode.trim(), dariEnv: false };
      setForm(baru); setAwal(baru);
      setPesan({ tipe: 'ok', teks: 'Tersimpan. Berlaku seketika. Tidak perlu deploy ulang.' });
    } catch {
      setPesan({ tipe: 'galat', teks: 'Gagal menghubungi server.' });
    } finally { setSimpan(false); }
  };

  const handleDeleteAkun = (id: string, nama: string) => {
    setConfirmState({
      message: `Hapus akun "${nama || 'ini'}"?`,
      description: 'Akun ini terdaftar lewat kode acara. Tindakan ini tidak bisa dibatalkan.',
      danger: true,
      confirmLabel: 'Hapus',
      onConfirm: async () => {
        setMenghapus(id);
        const { error } = await supabase.from('users').delete().eq('id', id).eq('daftar_via_event', true);
        setMenghapus(null);
        if (error) { setPesan({ tipe: 'galat', teks: `Gagal menghapus akun: ${error.message}` }); return; }
        setPesan({ tipe: 'ok', teks: `Akun "${nama || ''}" dihapus.` });
        const admin = getSession<User>();
        void logAudit({ user_id: admin?.id ?? '', user_name: admin?.full_name ?? '', action: 'delete', module: 'user', target_id: id });
        void ambil();
      },
    });
  };

  return {
    form, setForm, awal, muat, simpan, pesan, lihatKode, setLihatKode, confirmState, setConfirmState, menghapus,
    gambarQr, disalin, ambil, berubah, linkDaftar, salinLink, kirim, handleDeleteAkun,
  };
}
