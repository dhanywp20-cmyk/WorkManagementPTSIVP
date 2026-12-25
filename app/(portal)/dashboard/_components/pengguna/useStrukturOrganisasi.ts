'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { User, JABATAN_CONFIG, JabatanType } from '../shared';

export interface StrukturOrganisasiParams {
  allUsers: User[];
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  setSaving: Dispatch<SetStateAction<boolean>>;
  getUserById: (id: string) => User | undefined;
  fetchAll: () => Promise<void>;
}

export function useStrukturOrganisasi({ allUsers, notify, setSaving, getUserById, fetchAll }: StrukturOrganisasiParams) {
  const [orgFilter, setOrgFilter] = useState<'all' | 'Sales' | 'Marketing' | 'PTS'>('all');
  const [orgSelectedId, setOrgSelectedId] = useState('');
  const [orgSearch, setOrgSearch] = useState('');

  const orgGroupOf = (u: User | undefined): 'Sales' | 'Marketing' | 'PTS' | 'Lainnya' => {
    if (!u) return 'Lainnya';
    const tt = (u.team_type || '').toLowerCase();
    if (tt.startsWith('team pts')) return 'PTS';
    if (tt === 'marketing') return 'Marketing';
    if ((u.role || '').toLowerCase() === 'guest' || u.sales_division) return 'Sales';
    if (['team', 'admin', 'superadmin'].includes((u.role || '').toLowerCase())) return 'PTS';
    return 'Lainnya';
  };
  const ORG_GROUP_STYLE: Record<string, { bg: string; color: string }> = {
    Sales:     { bg: '#E6F1FB', color: '#0C447C' },
    Marketing: { bg: '#FBEAF0', color: '#72243E' },
    PTS:       { bg: '#E1F5EE', color: '#085041' },
    Lainnya:   { bg: '#F1EFE8', color: '#444441' },
  };

  const orgWouldCycle = (userId: string, newAtasanId: string): boolean => {
    let cur: string | null | undefined = newAtasanId;
    let guard = 0;
    while (cur && guard < 60) {
      if (cur === userId) return true;
      cur = allUsers.find(u => u.id === cur)?.atasan_id;
      guard++;
    }
    return false;
  };
  const handleSetAtasan = async (userId: string, atasanId: string) => {
    if (atasanId && atasanId === userId) { notify('error', 'Tidak bisa menjadi atasan diri sendiri.'); return; }
    if (atasanId && orgWouldCycle(userId, atasanId)) { notify('error', 'Ditolak. Pilihan ini membuat lingkaran hierarki.'); return; }
    setSaving(true);
    const { error } = await supabase.from('users').update({ atasan_id: atasanId || null }).eq('id', userId);
    if (!error && getUserById(userId)?.role?.toLowerCase() === 'guest') {
      const { error: galatPeta } = await supabase.from('user_supervisor_mappings').delete().eq('user_id', userId).select('id');
      const { error: galatTambah } = atasanId && !galatPeta ? await supabase.from('user_supervisor_mappings').insert({ user_id: userId, supervisor_id: atasanId }) : { error: galatPeta };
      if (galatTambah) notify('error', 'Struktur tersimpan, tapi mapping atasan per user gagal: ' + galatTambah.message);
    }
    if (error) notify('error', 'Gagal: ' + error.message + ' (pastikan migration atasan_id sudah dijalankan)');
    else { notify('success', 'Atasan diperbarui.'); await fetchAll(); }
    setSaving(false);
  };
  const orgTierOf = (u: User) => JABATAN_CONFIG[u.jabatan as JabatanType]?.tier ?? 0;
  const susunOrgChildren = () => {
    const anak: Record<string, User[]> = {};
    const orgUserIds = new Set(allUsers.map(u => u.id));
    allUsers.forEach(u => {
      const pid = u.atasan_id && orgUserIds.has(u.atasan_id) ? u.atasan_id : '__root__';
      (anak[pid] ||= []).push(u);
    });
    Object.values(anak).forEach(list => list.sort((a, b) => orgTierOf(b) - orgTierOf(a) || a.full_name.localeCompare(b.full_name, 'id')));
    return anak;
  };
  const orgChildren = susunOrgChildren();
  const orgAncestorsOf = (u: User): Set<string> => {
    const out = new Set<string>();
    let cur = u.atasan_id; let g = 0;
    while (cur && g < 60) { out.add(cur); cur = allUsers.find(x => x.id === cur)?.atasan_id; g++; }
    return out;
  };
  const cariOrgTerlihat = (): Set<string> | null => {
    const q = orgSearch.trim().toLowerCase();
    if (orgFilter === 'all' && !q) return null;
    const terlihat = new Set<string>();
    allUsers.forEach(u => {
      const matchGroup = orgFilter === 'all' || orgGroupOf(u) === orgFilter;
      const matchSearch = !q || u.full_name.toLowerCase().includes(q) || (u.username || '').toLowerCase().includes(q);
      if (!matchGroup || !matchSearch) return;
      terlihat.add(u.id);
      orgAncestorsOf(u).forEach(id => terlihat.add(id));
    });
    return terlihat;
  };
  const orgVisible = cariOrgTerlihat();

  return {
    orgFilter, setOrgFilter, orgSelectedId, setOrgSelectedId, orgSearch, setOrgSearch, orgGroupOf, ORG_GROUP_STYLE,
    handleSetAtasan, orgTierOf, orgChildren, orgVisible,
  };
}
