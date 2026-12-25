'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { teamTypeDariLabelPTS } from '@/lib/kelompok/inti';
import { adminUpdateUser } from '@/lib/pengguna/kelola-akun';
import { getSession } from '@/lib/auth/sesi';
import { logAudit } from '@/lib/audit/catat';
import { createNotification } from '@/lib/notifikasi/dalam-aplikasi';
import { supabase } from '@/lib/supabase/klien';
import type { ConfirmState } from '@/components';
import { User, DEFAULT_MENU_KEYS } from '../shared';

export interface PersetujuanAkunParams {
  setSaving: Dispatch<SetStateAction<boolean>>;
  notify: (type: 'success' | 'error', msg: string) => void;
  fetchUsers: () => Promise<void>;
  setConfirmState: Dispatch<SetStateAction<ConfirmState | null>>;
}

export function usePersetujuanAkun({ setSaving, notify, fetchUsers, setConfirmState }: PersetujuanAkunParams) {
  const [approvingUser, setApprovingUser] = useState<User | null>(null);
  const [approveMenus, setApproveMenus] = useState<string[]>(DEFAULT_MENU_KEYS);

  const handleApproveUser = async () => {
    if (!approvingUser) return;
    setSaving(true);
    const sd = approvingUser.sales_division ?? '';
    let role = 'guest'; let team_type: string | null = null; let sales_division: string | null = null;
    const timDariLabel = teamTypeDariLabelPTS(sd);
    if (timDariLabel) { role = 'team'; team_type = timDariLabel; }
    else if (sd.startsWith('Marketing:')) { role = 'guest'; team_type = 'Marketing'; sales_division = sd.replace('Marketing:', '') || null; }
    else { role = 'guest'; team_type = 'Guest'; sales_division = sd || null; }
    const { error } = await adminUpdateUser(approvingUser.id, { role, team_type, sales_division, allowed_menus: approveMenus });
    setSaving(false);
    if (error) { notify('error', 'Gagal approve: ' + error.message); return; }
    notify('success', `Akun ${approvingUser.full_name} berhasil disetujui.`);
    const admin = getSession<User>();
    logAudit({ user_id: admin?.id ?? '', user_name: admin?.full_name ?? '', action: 'approve', module: 'user', target_id: approvingUser.id, target_name: approvingUser.full_name, new_value: role }).catch(() => {});
    void createNotification({
      user_id: approvingUser.id,
      type: 'user',
      title: '✅ Akun Anda telah disetujui',
      body: `Selamat. Akun ${approvingUser.full_name} sudah aktif. Silakan login.`,
      action_url: '/dashboard',
      created_by: admin?.full_name ?? '',
    });
    setApprovingUser(null); setApproveMenus(DEFAULT_MENU_KEYS); fetchUsers();
  };

  const handleRejectUser = (userId: string, name: string) => {
    setConfirmState({ message: `Tolak & hapus pendaftaran "${name}"?`, description: 'Tindakan ini tidak bisa dibatalkan.', danger: true, confirmLabel: 'Tolak', onConfirm: async () => {
      const { error } = await supabase.from('users').delete().eq('id', userId);
      if (error) { notify('error', 'Gagal menolak.'); return; }
      notify('success', `Pendaftaran ${name} ditolak.`);
      const admin = getSession<User>();
      logAudit({ user_id: admin?.id ?? '', user_name: admin?.full_name ?? '', action: 'reject', module: 'user', target_id: userId, target_name: name }).catch(() => {});
      fetchUsers();
    }});
  };

  return { approvingUser, setApprovingUser, approveMenus, setApproveMenus, handleApproveUser, handleRejectUser };
}
