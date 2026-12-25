'use client';

import type { Dispatch, SetStateAction } from 'react';
import { formatUsername } from '@/components';
import { Kartu, Baris } from '../akun/BantuAkun';
import { User } from '../shared';

interface KartuInformasiProps {
  userData: User;
  editPhone: boolean;
  phoneInput: string;
  setPhoneInput: Dispatch<SetStateAction<string>>;
  handleSavePhone: () => Promise<void>;
  saving: boolean;
  setEditPhone: Dispatch<SetStateAction<boolean>>;
  bergabung: string;
}

export function KartuInformasi({
  userData, editPhone, phoneInput, setPhoneInput, handleSavePhone, saving, setEditPhone, bergabung,
}: KartuInformasiProps) {
  return (
    <Kartu icon="👤" judul="Informasi Pribadi & Kontak">
      <div className="divide-y divide-slate-100">
        <Baris icon="#"  label="Username / NIK"  value={formatUsername(userData.username)} />
        <Baris icon="👤" label="Nama Lengkap"    value={userData.full_name} />
        <Baris icon="📱" label="No. Telepon / WA">
          {editPhone ? (
            <div className="flex items-center gap-2">
              <input value={phoneInput} onChange={e => setPhoneInput(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-40 rounded-lg border border-slate-300 px-2.5 py-1 text-sm outline-hidden focus:ring-2 focus:ring-blue-200" />
              <button onClick={handleSavePhone} disabled={saving}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold disabled:opacity-40">Simpan</button>
              <button onClick={() => { setEditPhone(false); setPhoneInput(userData.phone_number || ''); }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold">Batal</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className={userData.phone_number ? 'text-slate-800 font-semibold text-sm' : 'text-slate-500 text-sm'}>
                {userData.phone_number || 'Belum diisi'}
              </span>
              <button onClick={() => setEditPhone(true)}
                className="text-[11px] text-blue-600 font-bold hover:underline">Ubah</button>
            </div>
          )}
        </Baris>
        {userData.team_type && (
          <Baris icon="👥" label="Tim" value={userData.team_type} />
        )}
        {userData.sales_division && (
          <Baris icon="🏢" label="Divisi" value={userData.sales_division} />
        )}
        {!userData.team_type && !userData.sales_division && (
          <Baris icon="🏢" label="Divisi / Tim" value="—" />
        )}
        <Baris icon="⭐" label="Jabatan"       value={userData.jabatan || '—'} />
        <Baris icon="📅" label="Bergabung Sejak" value={bergabung} />
        <Baris icon="🔑" label="Status Akun">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Aktif
          </span>
        </Baris>
      </div>
    </Kartu>
  );
}
