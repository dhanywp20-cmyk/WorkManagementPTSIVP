'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '../dashboard/_components/shared';
import { useDivisiSales, useMerek, type Merek } from '@/lib/merek/inti';
import { animasiMasuk, isiTeks } from '@/lib/merek/login';
import type { KunciLogin } from '@/lib/merek/kolom-login';
import { useKelompokPTS } from '@/lib/kelompok/inti';
import { kembaliTerang } from '@/components/sistem/Tema';
import { type HasilMasuk } from './LangkahDuaFaktor';
import { akunTertunda, PESAN_TERTUNDA } from '@/lib/auth/akun-tertunda';
import { bacaPengaturan } from '@/lib/notifikasi/pengaturan';
import { kanalOtpReset, sebutKanalOtp, type KanalOtp, type PilihanReset } from '@/lib/notifikasi/otp-reset';
import { pesanGalat } from '@/lib/galat/pesan';

export interface LayarMasukKonteks {
  onMasuk: (pengguna: User, dbToken: string | null) => void;
  onSelesai: () => void;
  merekPratinjau?: Merek;
}

export function useLayarMasuk(k: LayarMasukKonteks) {
  const { onMasuk, onSelesai, merekPratinjau } = k;
  const merekTersimpan = useMerek();
  const merek = merekPratinjau ?? merekTersimpan;
  const teks = useCallback((kunci: KunciLogin, isi?: Record<string, string>) => isiTeks(merek, merek[kunci], isi), [merek]);
  const daftarDivisi = useDivisiSales();
  const daftarKelompokPTS = useKelompokPTS();
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginErr, setLoginErr] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [langkah2fa, setLangkah2fa] = useState<{ tahap: 'kode_2fa' | 'daftar_2fa'; tantangan: string } | null>(null);
  const [registerErr, setRegisterErr] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [masukBerhasil, setMasukBerhasil] = useState(false);
  const [namaSapa, setNamaSapa] = useState('');
  const [registerForm, setRegisterForm] = useState({
    full_name: '',
    username: '',
    password: '',
    confirm_password: '',
    divisi: '',
    pts_type: '',
    sales_division: '',
    jabatan: '',
    phone_number: '',
    event_code: '',
  });
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registerBypass, setRegisterBypass] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<'request' | 'verify' | 'terkirim'>('request');
  const [forgotUsername, setForgotUsername] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPwd, setForgotNewPwd] = useState('');
  const [forgotConfirmPwd, setForgotConfirmPwd] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [kanalLupa, setKanalLupa] = useState<KanalOtp[] | null>(null);
  const [pilihanKanal, setPilihanKanal] = useState<PilihanReset>('admin');
  const pindahForm = useCallback((keDaftar: boolean) => {
    setShowRegister(keDaftar);
    setRegisterErr('');
    setLoginErr('');
    if (keDaftar) return;
    setRegisterSuccess(false);
    setRegisterBypass(false);
  }, []);

  const bukaLupaSandi = useCallback(() => {
    setShowForgot(true);
    setForgotStep('request');
    setForgotMsg(null);
    void bacaPengaturan(true).then(p => {
      const ada = kanalOtpReset(p);
      setKanalLupa(ada);
      setPilihanKanal(lama => (lama !== 'admin' && ada.includes(lama) ? lama : ada.includes('whatsapp') ? 'whatsapp' : 'admin'));
    });
  }, []);

  useEffect(() => {
    const kode = new URLSearchParams(window.location.search).get('kode');
    if (kode) setRegisterForm(f => ({ ...f, event_code: kode }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async () => {
    if (loginLoading) return;
    kembaliTerang();
    setLoginLoading(true);
    setLoginErr('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginForm.username, password: loginForm.password }),
      });
      const result = await res.json();
      if (res.ok && (result.tahap === 'kode_2fa' || result.tahap === 'daftar_2fa') && result.tantangan) {
        setLangkah2fa({ tahap: result.tahap, tantangan: result.tantangan });
        return;
      }
      if (!res.ok || !result.user) { setLoginErr(result.error || teks('pesanSalahLogin')); return; }
      lanjutMasuk(result);
    } catch { setLoginErr(teks('pesanGagalLogin')); } finally { setLoginLoading(false); }
  };

  const lanjutMasuk = (result: HasilMasuk) => {
    setLangkah2fa(null);
    const data = result.user as unknown as User;
    if (akunTertunda(data)) {
      setLoginErr(PESAN_TERTUNDA);
      return;
    }
    onMasuk(data, result.db_token ?? null);

    setNamaSapa(((data.full_name as string | undefined) ?? '').trim().split(/\s+/)[0] ?? '');
    setMasukBerhasil(true);
    const pakaiAnimasi = typeof window !== 'undefined'
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(onSelesai, pakaiAnimasi ? animasiMasuk(merek).milidetik : 0);
  };

  const handleForgotRequest = async () => {
    if (!forgotUsername.trim()) { setForgotMsg({ type: 'error', text: teks('pesanAkunLupa') }); return; }
    setForgotLoading(true); setForgotMsg(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: forgotUsername.trim().toLowerCase(), kanal: pilihanKanal }),
      });
      const data = await res.json();
      if (!res.ok) { setForgotMsg({ type: 'error', text: data.error }); return; }
      if (pilihanKanal === 'admin') {
        setForgotStep('terkirim');
        setForgotMsg({ type: 'success', text: teks('terkirimAdminLupa') });
        return;
      }
      const terpakai = (data.kanal ?? []) as KanalOtp[];
      const kanal = sebutKanalOtp(terpakai);
      setPilihanKanal(terpakai[0] ?? pilihanKanal);
      setForgotStep('verify');
      setForgotMsg({ type: 'success', text: teks('terkirimLupa', { kanal }) });
    } catch { setForgotMsg({ type: 'error', text: teks('pesanKirimLupa') }); }
    finally { setForgotLoading(false); }
  };

  const handleForgotVerify = async () => {
    if (!forgotOtp || !forgotNewPwd) { setForgotMsg({ type: 'error', text: teks('pesanIsiLupa') }); return; }
    if (forgotNewPwd !== forgotConfirmPwd) { setForgotMsg({ type: 'error', text: teks('pesanUlangDaftar') }); return; }
    setForgotLoading(true); setForgotMsg(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: forgotUsername, otp: forgotOtp, newPassword: forgotNewPwd }),
      });
      const data = await res.json();
      if (!res.ok) { setForgotMsg({ type: 'error', text: data.error }); return; }
      setForgotMsg({ type: 'success', text: teks('berhasilLupa') });
      setTimeout(() => {
        setShowForgot(false); setForgotStep('request');
        setForgotUsername(''); setForgotOtp(''); setForgotNewPwd(''); setForgotConfirmPwd('');
        setForgotMsg(null);
      }, 2000);
    } catch { setForgotMsg({ type: 'error', text: teks('pesanSimpanLupa') }); }
    finally { setForgotLoading(false); }
  };

  const handleRegister = async () => {
    const { full_name, username, password, confirm_password, divisi, pts_type, sales_division } = registerForm;
    if (!full_name.trim()) { setRegisterErr(teks('pesanNamaDaftar')); return; }
    if (!username.trim()) { setRegisterErr(teks('pesanEmailDaftar')); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username.trim())) { setRegisterErr(teks('pesanFormatDaftar')); return; }
    if (!password || password.length < 8) { setRegisterErr(teks('pesanPanjangDaftar')); return; }
    if (!/[A-Z]/.test(password)) { setRegisterErr(teks('pesanKapitalDaftar')); return; }
    if (!/[0-9]/.test(password)) { setRegisterErr(teks('pesanAngkaDaftar')); return; }
    if (password !== confirm_password) { setRegisterErr(teks('pesanUlangDaftar')); return; }
    if (!divisi) { setRegisterErr(teks('pesanDivisiDaftar')); return; }
    if (divisi === 'PTS' && !pts_type) { setRegisterErr(teks('pesanTipeDaftar')); return; }
    if ((divisi === 'Sales' || divisi === 'Marketing') && !sales_division) { setRegisterErr(teks('pesanUnitDaftar')); return; }
    setRegisterErr('');

    let requestedDivision: string | null = null;
    if (divisi === 'PTS') requestedDivision = pts_type;
    else if (divisi === 'Sales') requestedDivision = sales_division;
    else if (divisi === 'Marketing') requestedDivision = `Marketing:${sales_division}`;

    setRegisterLoading(true);
    try {
      const daftarRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: full_name.trim(),
          username: username.trim().toLowerCase(),
          password,
          sales_division: requestedDivision,
          divisi,
          pts_type,
          jabatan: registerForm.jabatan.trim() || null,
          phone_number: registerForm.phone_number.trim() || null,
          event_code: registerForm.event_code.trim() || null,
        }),
      });
      const hasilDaftar = await daftarRes.json().catch(() => ({}));
      if (!daftarRes.ok) {
        setRegisterErr(hasilDaftar.error || teks('pesanGagalDaftar'));
        setRegisterLoading(false);
        return;
      }
      setRegisterBypass(Boolean(hasilDaftar.bypass));
      setRegisterSuccess(true);
      setRegisterForm({ full_name: '', username: '', password: '', confirm_password: '', divisi: '', pts_type: '', sales_division: '', jabatan: '', phone_number: '', event_code: '' });
    } catch (err) {
      setRegisterErr(`${teks('pesanGagalDaftar')} ${pesanGalat(err)}`);
    }
    setRegisterLoading(false);
  };
  return {
    merek, teks, daftarDivisi, daftarKelompokPTS, pindahForm,
    loginForm, setLoginForm, loginErr, loginLoading, handleLogin, masukBerhasil, namaSapa,
    langkah2fa, setLangkah2fa, lanjutMasuk,
    showRegister, registerForm, setRegisterForm, registerErr, registerLoading, registerSuccess, registerBypass, handleRegister,
    showForgot, setShowForgot, bukaLupaSandi, forgotStep, forgotMsg, forgotLoading, kanalLupa, pilihanKanal, setPilihanKanal,
    forgotUsername, setForgotUsername, forgotOtp, setForgotOtp, forgotNewPwd, setForgotNewPwd, forgotConfirmPwd, setForgotConfirmPwd,
    handleForgotRequest, handleForgotVerify,
  };
}
