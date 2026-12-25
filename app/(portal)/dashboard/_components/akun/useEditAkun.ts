'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { teamTypeDariLabelPTS } from '@/lib/kelompok/inti';
import { adminUpdateUser, adminSetAccessLevel } from '@/lib/pengguna/kelola-akun';
import { getSession } from '@/lib/auth/sesi';
import { logAudit } from '@/lib/audit/catat';
import type { Kelompok } from '@/lib/kelompok/dasar';
import { User, ALL_MENU_KEYS } from '../shared';
import { propagateUserRename, pesanSebar } from './BantuAkun';

export interface EditAkunParams {
  kelompokPTSList: Kelompok[];
  notify: (type: 'success' | 'error', msg: string) => void;
  setSaving: Dispatch<SetStateAction<boolean>>;
  fetchUsers: () => Promise<void>;
  muatKunci: () => Promise<void>;
}

export function useEditAkun({ kelompokPTSList, notify, setSaving, fetchUsers, muatKunci }: EditAkunParams) {
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editOrig, setEditOrig] = useState<{ username: string; full_name: string } | null>(null);
  const [editDivisi, setEditDivisi] = useState('');
  const [editPtsType, setEditPtsType] = useState('');
  const [editPtsDaerah, setEditPtsDaerah] = useState('');
  const [editAccessLevel, setEditAccessLevel] = useState<'full' | 'guest'>('guest');
  const [editPimpinanAwal, setEditPimpinanAwal] = useState(false);
  const [editBisaDitugaskan, setEditBisaDitugaskan] = useState(true);

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    const isCabangEdit2 = editDivisi === 'PTS' && kelompokPTSList.find(k => k.label === editPtsType)?.cabang === true;
    if (isCabangEdit2 && !editPtsDaerah.trim()) { notify('error', 'Alamat Daerah wajib diisi untuk PTS Cabang.'); return; }
    const passwordBaru = (editingUser.password ?? '').trim();
    if (passwordBaru) {
      if (passwordBaru.length < 8) { notify('error', 'Password minimal 8 karakter.'); return; }
      if (!/[A-Z]/.test(passwordBaru)) { notify('error', 'Password harus mengandung minimal 1 huruf kapital.'); return; }
      if (!/[0-9]/.test(passwordBaru)) { notify('error', 'Password harus mengandung minimal 1 angka.'); return; }
    }
    setSaving(true);
    let role = editingUser.role;
    let team_type: string | null = editingUser.team_type ?? null;
    if (editDivisi) {
      if (editDivisi === 'PTS') {
        role = 'team';
        team_type = teamTypeDariLabelPTS(editPtsType);
      } else if (editDivisi === 'Sales') { role = 'guest'; team_type = 'Guest'; }
      else if (editDivisi === 'Marketing') { role = 'guest'; team_type = 'Marketing'; }
    }
    const updatePayload: Record<string, unknown> = {
      username: editingUser.username, full_name: editingUser.full_name, role, team_type,
      allowed_menus: editingUser.allowed_menus ?? ALL_MENU_KEYS,
      jabatan: editingUser.jabatan ?? null, phone_number: editingUser.phone_number ?? null,
      sales_division: (editDivisi === 'Sales' || editDivisi === 'Marketing') ? (editingUser.sales_division ?? null) : null,
      ...(editDivisi ? { is_internal_sales: editDivisi === 'Marketing' || (editDivisi === 'Sales' && ['IVP', 'MVI', 'MLDS'].includes(editingUser.sales_division ?? '')) } : {}),
      ...(editDivisi === 'PTS' ? { pts_daerah: isCabangEdit2 ? editPtsDaerah.trim() : null } : {}),
      piket_akses: role === 'team' ? null : (editingUser.piket_akses === 'lingkup' ? 'lingkup' : null),
      piket_ubah: role === 'team' ? false : editingUser.piket_ubah === true,
      bisa_ditugaskan: editBisaDitugaskan,
      tanggal_nonaktif: role === 'team' ? (editingUser.tanggal_nonaktif || null) : null,
      ...((editingUser.pimpinan === true) !== editPimpinanAwal ? { pimpinan: role === 'team' ? false : editingUser.pimpinan === true } : {}) };
    const { error } = await adminUpdateUser(editingUser.id, updatePayload);
    if (error) { setSaving(false); notify('error', 'Gagal menyimpan: ' + error.message); return; }

    const aksesLama = editingUser.access_level === 'full' ? 'full' : 'guest';
    if (role === 'team' && editAccessLevel !== aksesLama) {
      const { error: eAkses } = await adminSetAccessLevel(editingUser.id, editAccessLevel);
      if (eAkses) { setSaving(false); notify('error', 'Data tersimpan, tapi akses gagal diubah: ' + eAkses.message); return; }
    }

    if (passwordBaru) {
      const resPw = await fetch('/api/auth/change-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: editingUser.id, newPassword: passwordBaru }),
      });
      if (!resPw.ok) {
        const j = await resPw.json().catch(() => ({}));
        setSaving(false); notify('error', 'Data tersimpan, tapi password gagal diubah: ' + (j.error || resPw.status)); return;
      }
    }

    const sebar = await propagateUserRename(editingUser, editOrig);
    setSaving(false);
    notify(sebar.taraf === 'ok' ? 'success' : 'error', pesanSebar(sebar));
    const admin = getSession<User>(); void logAudit({ user_id: admin?.id ?? '', user_name: admin?.full_name ?? '', action: 'update', module: 'user', target_id: editingUser.id, target_name: editingUser.full_name });
    setEditingUser(null); setEditDivisi(''); setEditPtsType(''); setEditPtsDaerah(''); fetchUsers(); void muatKunci();
  };

  return {
    editingUser, setEditingUser, setEditOrig, editDivisi, setEditDivisi, editPtsType, setEditPtsType, editPtsDaerah,
    setEditPtsDaerah, editAccessLevel, setEditAccessLevel, setEditPimpinanAwal, editBisaDitugaskan,
    setEditBisaDitugaskan, handleSaveEdit,
  };
}
