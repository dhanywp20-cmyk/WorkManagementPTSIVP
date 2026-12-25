'use client';

import type { Kelompok } from '@/lib/kelompok/inti';
import { JABATAN_LIST, JABATAN_CONFIG, ALL_MENU_KEYS, DEFAULT_MENU_KEYS } from '../shared';
import { IkonTeks } from '@/components/ui/Ikon';
import React from 'react';
import { paketMenuKelompok } from './AccountSettingsInline';

export interface TabTambahAkunProps {
  MenuPermissionSelector: ({ selected, target }: { selected: string[]; target: "new" | "edit"; }) => React.JSX.Element;
  activeTab: "list" | "add" | "pending";
  daftarDivisi: string[];
  handleAddUser: () => Promise<void>;
  kelompokPTSList: Kelompok[];
  newUser: {
    username: string;
    password: string;
    full_name: string;
    role: string;
    team_type: string;
    phone_number: string;
    sales_division: string;
    jabatan: string;
    allowed_menus: string[];
    divisi: string;
    pts_type: string;
    pts_daerah: string;
  };
  saving: boolean;
  setNewUser: React.Dispatch<React.SetStateAction<{
    username: string;
    password: string;
    full_name: string;
    role: string;
    team_type: string;
    phone_number: string;
    sales_division: string;
    jabatan: string;
    allowed_menus: string[];
    divisi: string;
    pts_type: string;
    pts_daerah: string;
  }>>;
}

export function TabTambahAkun({ MenuPermissionSelector, activeTab, daftarDivisi, handleAddUser, kelompokPTSList, newUser, saving, setNewUser }: TabTambahAkunProps) {
  return (
    <>
      {activeTab === 'add' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 formulir:grid-cols-3 gap-3">
            <div>
              <label htmlFor="dasbor-tab-tambah-akun-full-name" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Full Name *</label>
              <input
                id="dasbor-tab-tambah-akun-full-name"
                value={newUser.full_name}
                onChange={e => setNewUser({ ...newUser, full_name: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                placeholder="Nama lengkap"
              />
            </div>
            <div>
              <label htmlFor="dasbor-tab-tambah-akun-username" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Username *</label>
              <input
                id="dasbor-tab-tambah-akun-username"
                value={newUser.username}
                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                placeholder="username"
              />
            </div>
            <div>
              <label htmlFor="dasbor-tab-tambah-akun-password" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Password *</label>
              <input
                id="dasbor-tab-tambah-akun-password"
                value={newUser.password}
                onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                placeholder="min 6 karakter"
              />
            </div>
            <div className="formulir:col-span-3">
              <label htmlFor="dasbor-tab-tambah-akun-divisi" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Divisi *</label>
              <select id="dasbor-tab-tambah-akun-divisi" value={newUser.divisi} onChange={e => {
                const divisi = e.target.value;
                const semua = divisi === 'Administrator' || divisi === 'Viewer';
                setNewUser({
                  ...newUser,
                  divisi,
                  pts_type: '',
                  pts_daerah: '',
                  sales_division: '',
                  allowed_menus: semua ? [...ALL_MENU_KEYS] : (newUser.divisi === 'Administrator' || newUser.divisi === 'Viewer' ? DEFAULT_MENU_KEYS : newUser.allowed_menus),
                });
              }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400 bg-white">
                <option value="">-- Pilih Divisi --</option>
                <option value="PTS">PTS</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Administrator">Administrator</option>
                <option value="Viewer">Viewer (lihat semua, hanya baca)</option>
              </select>
            </div>
            {newUser.divisi === 'PTS' && (
              <div className="formulir:col-span-3">
                <label htmlFor="dasbor-tab-tambah-akun-tipe-pts" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Tipe PTS *</label>
                <select id="dasbor-tab-tambah-akun-tipe-pts" value={newUser.pts_type} onChange={e => setNewUser({
                  ...newUser,
                  pts_type: e.target.value,
                  pts_daerah: '',
                  allowed_menus: paketMenuKelompok(e.target.value, kelompokPTSList),
                })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400 bg-white">
                  <option value="">-- Pilih Tipe PTS --</option>
                  {kelompokPTSList.map(k => <option key={k.nama} value={k.label}>{k.label} → {k.nama}</option>)}
                </select>
              </div>
            )}
            {newUser.divisi === 'PTS' && kelompokPTSList.find(k => k.label === newUser.pts_type)?.cabang && (
              <div className="formulir:col-span-3">
                <label htmlFor="dasbor-tab-tambah-akun-alamat-daerah" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Alamat Daerah *</label>
                <input id="dasbor-tab-tambah-akun-alamat-daerah" value={newUser.pts_daerah} onChange={e => setNewUser({ ...newUser, pts_daerah: e.target.value })}
                  placeholder="Contoh: Surabaya, Bandung, Medan..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400" />
                <p className="text-[11px] text-slate-500 mt-1">Otomatis mengisi Daerah/Kota saat dipilih di dropdown PTS Cabang, Reminder Schedule.</p>
              </div>
            )}
            {(newUser.divisi === 'Sales' || newUser.divisi === 'Marketing') && (
              <div className="formulir:col-span-3">
                <label htmlFor="dasbor-tab-tambah-akun-sales-division" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Sales Division *</label>
                <select id="dasbor-tab-tambah-akun-sales-division" value={newUser.sales_division} onChange={e => setNewUser({ ...newUser, sales_division: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400 bg-white">
                  <option value="">-- Pilih Sales Division --</option>{daftarDivisi.map(div => <option key={div} value={div}>{div}</option>)}
                </select>
              </div>
            )}
            <div>
              <label htmlFor="dasbor-tab-tambah-akun-jabatan" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest">Jabatan</label>
              <select
                id="dasbor-tab-tambah-akun-jabatan"
                value={newUser.jabatan}
                onChange={e => setNewUser({ ...newUser, jabatan: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400 bg-white"
              >
                <option value="">Pilih Jabatan</option>{JABATAN_LIST.map(j => <option key={j} value={j}>{JABATAN_CONFIG[j].icon} {j}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="dasbor-tab-tambah-akun-no-telepon-wa" className="block text-xs font-bold mb-1 text-slate-600 uppercase tracking-widest"><IkonTeks nama="📱" />No. Telepon / WA</label>
              <input
                id="dasbor-tab-tambah-akun-no-telepon-wa"
                value={newUser.phone_number}
                onChange={e => setNewUser({ ...newUser, phone_number: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                placeholder="Contoh: 08123456789"
              />
            </div>
            <div className="formulir:col-span-3">
              {MenuPermissionSelector({ selected: newUser.allowed_menus, target: "new" })}
            </div>
          </div>
          <button onClick={handleAddUser} disabled={saving}
            className="w-full bg-linear-to-r from-rose-600 to-rose-700 text-white py-3 rounded-lg font-semibold hover:from-rose-700 hover:to-rose-800 transition-all text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            <IkonTeks nama="➕" />Tambah Akun
          </button>
        </div>
      )}
    </>
  );
}
