'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { teamTypeDariLabelPTS } from '@/lib/kelompok/inti';
import { adminCreateUser } from '@/lib/pengguna/kelola-akun';
import { getSession } from '@/lib/auth/sesi';
import { logAudit } from '@/lib/audit/catat';
import type { Kelompok } from '@/lib/kelompok/dasar';
import { DEFAULT_MENU_KEYS, User } from '../shared';
import { sendWelcomeWA } from './BantuAkun';

export interface TambahAkunParams {
  notify: (type: 'success' | 'error', msg: string) => void;
  kelompokPTSList: Kelompok[];
  setSaving: Dispatch<SetStateAction<boolean>>;
  setActiveTab: Dispatch<SetStateAction<'list' | 'add' | 'pending'>>;
  fetchUsers: () => Promise<void>;
}

export function useTambahAkun({ notify, kelompokPTSList, setSaving, setActiveTab, fetchUsers }: TambahAkunParams) {
  const [newUser, setNewUser] = useState({
    username: '', password: '', full_name: '', role: 'guest', team_type: '', phone_number: '', sales_division: '', jabatan: '', allowed_menus: DEFAULT_MENU_KEYS, divisi: '', pts_type: '', pts_daerah: '',
  });

  const handleAddUser = async () => {
    if (!newUser.username || !newUser.password || !newUser.full_name) { notify('error', 'Semua field wajib diisi.'); return; }
    if (!newUser.divisi) { notify('error', 'Divisi wajib dipilih.'); return; }
    if (newUser.divisi === 'PTS' && !newUser.pts_type) { notify('error', 'Tipe PTS wajib dipilih.'); return; }
    if (newUser.divisi === 'Sales' && !newUser.sales_division) { notify('error', 'Sales Division wajib diisi.'); return; }
    const isCabangBaru2 = kelompokPTSList.find(k => k.label === newUser.pts_type)?.cabang === true;
    if (newUser.divisi === 'PTS' && isCabangBaru2 && !newUser.pts_daerah.trim()) { notify('error', 'Alamat Daerah wajib diisi untuk PTS Cabang.'); return; }

    let role = 'guest';
    let team_type: string | null = null;
    const peranKhusus: Record<string, unknown> =
      newUser.divisi === 'Administrator' ? { access_level: 'full', kpi_enabled: false }
      : newUser.divisi === 'Viewer' ? { pimpinan: true }
      : {};
    if (newUser.divisi === 'Administrator') {
      role = 'admin';
    } else if (newUser.divisi === 'Viewer') {
      role = 'guest'; team_type = 'Guest';
    } else if (newUser.divisi === 'PTS') {
      role = 'team';
      team_type = teamTypeDariLabelPTS(newUser.pts_type);
    } else if (newUser.divisi === 'Sales') {
      role = 'guest'; team_type = 'Guest';
    } else if (newUser.divisi === 'Marketing') {
      role = 'guest'; team_type = 'Marketing';
    }

    setSaving(true);
    const isInternalSales = newUser.divisi === 'Marketing' || (newUser.divisi === 'Sales' && ['IVP', 'MVI', 'MLDS'].includes(newUser.sales_division));
    const insertPayload: Record<string, unknown> = {
      username: newUser.username, full_name: newUser.full_name, role, team_type, allowed_menus: newUser.allowed_menus,
      jabatan: newUser.jabatan || null, phone_number: newUser.phone_number || null,
      sales_division: (newUser.divisi === 'Sales' || newUser.divisi === 'Marketing') ? (newUser.sales_division || null) : null,
      is_internal_sales: isInternalSales, pts_daerah: isCabangBaru2 ? newUser.pts_daerah.trim() : null, ...peranKhusus,
    };
    const { id: createdId, error } = await adminCreateUser(insertPayload);
    if (!error && createdId && newUser.password) {
      await fetch('/api/auth/set-credential', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: createdId, password: newUser.password }),
      });
    }
    setSaving(false);
    if (error) { notify('error', 'Gagal menambah akun: ' + error.message); return; }
    notify('success', 'Akun berhasil ditambahkan.');
    sendWelcomeWA(newUser.phone_number, newUser.full_name, newUser.username, newUser.password);
    const admin = getSession<User>(); void logAudit({ user_id: admin?.id ?? '', user_name: admin?.full_name ?? '', action: 'create', module: 'user', target_name: newUser.full_name, notes: `Tambah akun: ${newUser.username}` });
    setNewUser({ username: '', password: '', full_name: '', role: 'guest', team_type: '', phone_number: '', sales_division: '', jabatan: '', allowed_menus: DEFAULT_MENU_KEYS, divisi: '', pts_type: '', pts_daerah: '' });
    setActiveTab('list'); fetchUsers();
  };

  return { newUser, setNewUser, handleAddUser };
}
