'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { bolehDiwaypiDan2FA } from '@/lib/pengguna/wewenang';
import { Kartu } from '../akun/BantuAkun';
import { Profil2FA } from './Profil2FA';
import { ProfilIntegrasi } from './ProfilIntegrasi';
import { User } from '../shared';

interface KartuSandiProps {
  editPassword: boolean;
  passwordInput: string;
  setPasswordInput: Dispatch<SetStateAction<string>>;
  getPasswordStrength: (pwd: string) => { score: number; label: string; color: string; };
  confirmPassword: string;
  setConfirmPassword: Dispatch<SetStateAction<string>>;
  handleSavePassword: () => Promise<void>;
  saving: boolean;
  setEditPassword: Dispatch<SetStateAction<boolean>>;
  userData: User;
}

export function KartuSandi({
  editPassword, passwordInput, setPasswordInput, getPasswordStrength, confirmPassword, setConfirmPassword,
  handleSavePassword, saving, setEditPassword, userData,
}: KartuSandiProps) {
  return (
    <Kartu icon="🛡️" judul="Keamanan & Sandi">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Sesi Saat Ini</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online &amp; Terotentikasi
          </span>
        </div>
        {editPassword ? (
          <div className="space-y-2 pt-1">
            <input type="password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)}
              placeholder="Password baru (min. 8 karakter, 1 kapital, 1 angka)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-blue-200" />
            {passwordInput && (() => {
              const { score, label, color } = getPasswordStrength(passwordInput);
              return (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${color} transition-all`} style={{ width: `${(score / 5) * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">{label}</span>
                </div>
              );
            })()}
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-blue-200" />
            {confirmPassword && passwordInput !== confirmPassword && (
              <p className="text-[11px] text-red-500 font-semibold">Password tidak cocok</p>
            )}
            <div className="flex gap-2">
              <button onClick={handleSavePassword} disabled={saving}
                className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg disabled:opacity-40">Simpan Password</button>
              <button onClick={() => { setEditPassword(false); setPasswordInput(''); setConfirmPassword(''); }}
                className="px-3 py-1.5 bg-slate-100 text-slate-500 text-xs font-bold rounded-lg">Batal</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setEditPassword(true)}
            className="w-full py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
            <IkonTeks nama="🔑" />Ubah Password
          </button>
        )}
        {bolehDiwaypiDan2FA(userData) && <><Profil2FA /><ProfilIntegrasi /></>}
      </div>
    </Kartu>
  );
}
