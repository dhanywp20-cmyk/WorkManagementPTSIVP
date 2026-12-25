'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { supabase, User, Material, Question, DialogState } from '../shared';

export interface BuatSesiParams {
  setDialog: Dispatch<SetStateAction<DialogState>>;
  materials: Material[];
  questions: Question[];
  teamUsers: User[];
  user: User;
  load: () => Promise<void>;
}

export function useBuatSesi({ setDialog, materials, questions, teamUsers, user, load }: BuatSesiParams) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    session_name: '', material_id: '', batch_filter: '',
    question_count: 10, timer_minutes: 30, passing_grade: 70,
    allow_retake: true, acak_soal: false, target_mode: 'all' as 'all' | 'role' | 'user' | 'division',
    target_roles: [] as string[],
    target_user_ids: [] as string[],
    target_divisions: [] as string[],
    open_at: '', close_at: '',
    session_type: 'abcd' as 'abcd' | 'essay',
  });
  const [saving, setSaving] = useState(false);
  const [cariAnggota, setCariAnggota] = useState('');
  const [cariDivisi, setCariDivisi]   = useState('');

  const toggleTargetUser = (uid: string) => {
    setForm(p => ({
      ...p,
      target_user_ids: p.target_user_ids.includes(uid)
        ? p.target_user_ids.filter(id => id !== uid)
        : [...p.target_user_ids, uid],
    }));
  };

  const toggleTargetRole = (role: string) => {
    setForm(p => ({
      ...p,
      target_roles: p.target_roles.includes(role)
        ? p.target_roles.filter(r => r !== role)
        : [...p.target_roles, role],
    }));
  };

  const toggleTargetDivision = (div: string) => {
    setForm(p => ({
      ...p,
      target_divisions: p.target_divisions.includes(div)
        ? p.target_divisions.filter(d => d !== div)
        : [...p.target_divisions, div],
    }));
  };

  const handleCreate = async () => {
    if (!form.session_name.trim()) { setDialog({ type: 'error', message: 'Nama sesi wajib diisi.' }); return; }
    if (!form.material_id) { setDialog({ type: 'error', message: 'Pilih materi.' }); return; }
    if (form.target_mode === 'role' && form.target_roles.length === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 role.' }); return; }
    if (form.target_mode === 'user' && form.target_user_ids.length === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 anggota.' }); return; }
    if (form.target_mode === 'division' && form.target_divisions.length === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 sales division.' }); return; }
    if (form.open_at && form.close_at && new Date(form.open_at) >= new Date(form.close_at)) {
      setDialog({ type: 'error', message: 'Waktu tutup harus setelah waktu buka.' }); return;
    }
    const mat = materials.find(m => m.id === form.material_id);
    const pool = questions.filter(q =>
      q.material_id === form.material_id &&
      (!form.batch_filter || (q).batch_name === form.batch_filter) &&
      ((q).question_type ?? 'abcd') === form.session_type
    );
    if (pool.length < form.question_count) {
      const batchInfo = form.batch_filter ? ` di grup "${form.batch_filter}"` : '';
      const typeLabel = form.session_type === 'essay' ? 'soal essay' : 'soal ABCD';
      setDialog({ type: 'error', message: `Hanya ada ${pool.length} ${typeLabel}${batchInfo}. Kurangi jumlah soal atau tambah soal ${typeLabel} terlebih dahulu.` }); return;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, form.question_count);
    let resolvedTargetIds: string[] | null = null;
    if (form.target_mode === 'role') {
      resolvedTargetIds = teamUsers
        .filter(u => form.target_roles.includes((u.role ?? '').toLowerCase()))
        .map(u => u.id);
    } else if (form.target_mode === 'user') {
      resolvedTargetIds = form.target_user_ids;
    } else if (form.target_mode === 'division') {
      resolvedTargetIds = teamUsers
        .filter(u => form.target_divisions.includes((u).sales_division ?? ''))
        .map(u => u.id);
    }
    setSaving(true);
    const { error } = await supabase.from('lc_quiz_sessions').insert([{
      session_name: form.session_name, material_id: form.material_id,
      materi_name: form.batch_filter ? `${mat?.materi_name ?? ''} — ${form.batch_filter}` : (mat?.materi_name ?? ''),
      question_ids: shuffled.map(q => q.id), question_count: form.question_count,
      timer_minutes: form.timer_minutes || null, passing_grade: form.passing_grade,
      allow_retake: form.allow_retake, acak_soal: form.acak_soal, is_active: true, created_by: user.id,
      target_user_ids: resolvedTargetIds,
      open_at: form.open_at ? new Date(form.open_at).toISOString() : null,
      close_at: form.close_at ? new Date(form.close_at).toISOString() : null,
      scheduled_at: form.open_at ? new Date(form.open_at).toISOString() : null,
      session_type: form.session_type,
    }]);
    setSaving(false);
    if (error) { setDialog({ type: 'error', message: 'Error: ' + error.message }); return; }
    setShowForm(false);
    setForm({
      session_name: '', material_id: '', batch_filter: '', question_count: 10, timer_minutes: 30, passing_grade: 70,
      allow_retake: true, acak_soal: false, target_mode: 'all', target_roles: [], target_user_ids: [], target_divisions: [],
      open_at: '', close_at: '', session_type: 'abcd',
    });
    load();
    setDialog({ type: 'success', message: 'Sesi quiz berhasil dibuat.' });
  };

  return {
    showForm, setShowForm, form, setForm, saving, cariAnggota, setCariAnggota, cariDivisi, setCariDivisi,
    toggleTargetUser, toggleTargetRole, toggleTargetDivision, handleCreate,
  };
}
