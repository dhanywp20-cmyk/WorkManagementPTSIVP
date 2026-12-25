import type { ReactElement } from 'react';
import { modulBoleh } from '@/lib/lisensi/klien';

export type Bagian = 
  | 'settings' | 'userManagement' | 'picBrand' | 'kpiRoster' | 'merek' | 'namaMenu' | 'widgetDasbor' | 'kelompok' | 'integrasi'
  | 'kodeAcara' | 'daftarPilihan' | 'android' | 'kesehatan' | 'perbandingan' | 'keamanan' | 'lisensi';

const MODUL_TAB: Partial<Record<string, string>> = { integrasi: 'integrasi', android: 'integrasi', perbandingan: 'tools-team', kpiRoster: 'kpi-team' };

export const tabTersedia = (k: string) => { const m = MODUL_TAB[k]; return !m || modulBoleh(m); };

export const GRUP_NAV: { key: 'organization' | 'appearance' | 'notifications' | 'system'; label: string }[] = [
  { key: 'organization',  label: 'Organisasi' },
  { key: 'appearance',    label: 'Tampilan' },
  { key: 'notifications', label: 'Notifikasi' },
  { key: 'system',        label: 'Sistem' },
];

export const NAV_ADMIN: { key: Bagian; group: typeof GRUP_NAV[number]['key']; label: string; icon: ReactElement; color: string; activeBg: string; activeBorder: string; activeText: string }[] = [
  {
    key: 'settings',
    group: 'organization',
    label: 'Account Settings',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>,
    color: '#4338ca', activeBg: 'rgba(99,102,241,0.1)', activeBorder: 'rgba(99,102,241,0.4)', activeText: '#4338ca',
  },
  {
    key: 'userManagement',
    group: 'organization',
    label: 'User Management',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>,
    color: '#0f766e', activeBg: 'rgba(13,148,136,0.1)', activeBorder: 'rgba(13,148,136,0.4)', activeText: '#0f766e',
  },
  {
    key: 'kodeAcara',
    group: 'organization',
    label: 'Kode Acara',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>,
    color: '#9333ea', activeBg: 'rgba(147,51,234,0.1)', activeBorder: 'rgba(147,51,234,0.4)', activeText: '#7e22ce',
  },
  {
    key: 'picBrand',
    group: 'organization',
    label: 'PIC Brand',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
      />
    </svg>,
    color: '#b45309', activeBg: 'rgba(217,119,6,0.1)', activeBorder: 'rgba(217,119,6,0.4)', activeText: '#b45309',
  },
  {
    key: 'daftarPilihan',
    group: 'organization',
    label: 'Daftar Pilihan',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h10" /></svg>,
    color: '#0f766e', activeBg: 'rgba(13,148,136,0.1)', activeBorder: 'rgba(13,148,136,0.4)', activeText: '#0f766e',
  },
  {
    key: 'kpiRoster',
    group: 'organization',
    label: 'KPI Roster',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>,
    color: '#0369a1', activeBg: 'rgba(3,105,161,0.1)', activeBorder: 'rgba(3,105,161,0.4)', activeText: '#0369a1',
  },
  {
    key: 'merek',
    group: 'appearance',
    label: 'Dashboard Setting',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
      />
    </svg>,
    color: '#7e22ce', activeBg: 'rgba(147,51,234,0.1)', activeBorder: 'rgba(147,51,234,0.4)', activeText: '#7e22ce',
  },
  {
    key: 'namaMenu',
    group: 'appearance',
    label: 'Nama Menu',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7V5h16v2M9 19h6M12 5v14" /></svg>,
    color: '#7e22ce', activeBg: 'rgba(147,51,234,0.1)', activeBorder: 'rgba(147,51,234,0.4)', activeText: '#7e22ce',
  },
  {
    key: 'widgetDasbor',
    group: 'appearance',
    label: 'Widget Dashboard',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5h6v6H4zM14 5h6v4h-6zM4 15h6v5H4zM14 13h6v7h-6z" /></svg>,
    color: '#7e22ce', activeBg: 'rgba(147,51,234,0.1)', activeBorder: 'rgba(147,51,234,0.4)', activeText: '#7e22ce',
  },
  {
    key: 'kelompok',
    group: 'notifications',
    label: 'Kelompok & Notifikasi',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>,
    color: '#be185d', activeBg: 'rgba(219,39,119,0.1)', activeBorder: 'rgba(219,39,119,0.4)', activeText: '#be185d',
  },
  {
    key: 'integrasi',
    group: 'notifications',
    label: 'Integrations',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
    color: '#0e7490', activeBg: 'rgba(8,145,178,0.1)', activeBorder: 'rgba(8,145,178,0.4)', activeText: '#0e7490',
  },
  {
    key: 'android',
    group: 'notifications',
    label: 'Aplikasi Android',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>,
    color: '#047857', activeBg: 'rgba(16,185,129,0.1)', activeBorder: 'rgba(16,185,129,0.4)', activeText: '#047857',
  },
  {
    key: 'perbandingan',
    group: 'system',
    label: 'Product Comparison',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 006 0L7 7zm10 0l-3 7a3 3 0 006 0l-3-7z" />
    </svg>,
    color: '#1d4ed8', activeBg: 'rgba(29,78,216,0.1)', activeBorder: 'rgba(29,78,216,0.4)', activeText: '#1d4ed8',
  },
  {
    key: 'lisensi',
    group: 'system',
    label: 'Lisensi',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>,
    color: '#4338ca', activeBg: 'rgba(99,102,241,0.1)', activeBorder: 'rgba(99,102,241,0.4)', activeText: '#4338ca',
  },
  {
    key: 'keamanan',
    group: 'system',
    label: 'Keamanan Login',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3zm-2.5 9l1.8 1.8L15 10" />
    </svg>,
    color: '#0f766e', activeBg: 'rgba(15,118,110,0.1)', activeBorder: 'rgba(15,118,110,0.4)', activeText: '#0f766e',
  },
  {
    key: 'kesehatan',
    group: 'system',
    label: 'Kesehatan Sistem',
    icon: <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h4l3-8 4 16 3-8h4" /></svg>,
    color: '#be123c', activeBg: 'rgba(225,29,72,0.1)', activeBorder: 'rgba(225,29,72,0.4)', activeText: '#be123c',
  },
];

export const KETERANGAN_BAGIAN: Partial<Record<Bagian, string>> = {
  settings: 'Kelola akun user & hak akses menu',
  userManagement: 'Struktur Organisasi, Atasan & CC (per grup / per user), IVP & MVI Account',
  kodeAcara: 'Pendaftaran acara tanpa persetujuan admin',
  picBrand: 'Mapping Brand PIC per divisi & produk',
  kpiRoster: 'Pilih anggota tim yang masuk dalam penilaian KPI',
  merek: 'Logo, nama, warna header & tampilan halaman login',
  namaMenu: 'Ganti nama menu sesuai istilah perusahaan',
  widgetDasbor: 'Perubahan langsung terlihat di dashboard sebelah kanan',
  kelompok: 'Daftar kelompok kerja & lonceng yang boleh dilihat masing-masing',
  integrasi: 'Kanal notifikasi (In-App, WhatsApp, Telegram) & event mana lewat kanal mana',
  android: 'Unggah APK baru - langsung tampil di Profil untuk diunduh',
  kesehatan: 'Cron, kuota paket Free, keamanan basis data, pemakaian AI & WA',
  keamanan: 'Verifikasi 2 langkah (authenticator)',
  lisensi: 'Edisi & masa berlaku lisensi',
};
