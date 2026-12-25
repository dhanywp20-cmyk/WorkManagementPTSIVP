'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { QuizSession, supabase, User, DialogState } from '../shared';

export interface AlihkanSesiParams {
  setDialog: Dispatch<SetStateAction<DialogState>>;
  teamUsers: User[];
  user: User;
  load: () => Promise<void>;
}

export function useAlihkanSesi({ setDialog, teamUsers, user, load }: AlihkanSesiParams) {
  const [cariAnggotaUlang, setCariAnggotaUlang] = useState('');
  const [cariDivisiUlang, setCariDivisiUlang]   = useState('');

  const [showReassign, setShowReassign] = useState(false);
  const [reassignSource, setReassignSource] = useState<QuizSession | null>(null);
  const [reassignForm, setReassignForm] = useState({
    session_name  : '',
    timer_minutes : 30,
    passing_grade : 70,
    allow_retake  : true,
    acak_soal     : false,
    target_mode   : 'all' as 'all' | 'role' | 'user' | 'division',
    target_roles  : [] as string[],
    target_user_ids : [] as string[],
    target_divisions: [] as string[],
    open_at  : '',
    close_at : '',
  });
  const [reassigning, setReassigning] = useState(false);

  const openReassign = (session: QuizSession) => {
    setReassignSource(session);
    setReassignForm({
      session_name   : session.session_name,
      timer_minutes  : session.timer_minutes ?? 30,
      passing_grade  : session.passing_grade,
      allow_retake   : session.allow_retake,
      acak_soal      : session.acak_soal ?? false,
      target_mode    : 'all',
      target_roles   : [],
      target_user_ids: [],
      target_divisions: [],
      open_at  : '',
      close_at : '',
    });
    setCariAnggotaUlang(''); setCariDivisiUlang('');
    setShowReassign(true);
  };

  const handleReassign = async () => {
    if (!reassignSource) return;
    if (!reassignForm.session_name.trim()) { setDialog({ type: 'error', message: 'Nama sesi wajib diisi.' }); return; }
    if (reassignForm.target_mode === 'role'     && reassignForm.target_roles.length     === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 role.' }); return; }
    if (reassignForm.target_mode === 'user'     && reassignForm.target_user_ids.length  === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 anggota.' }); return; }
    if (reassignForm.target_mode === 'division' && reassignForm.target_divisions.length === 0) { setDialog({ type: 'error', message: 'Pilih minimal 1 divisi.' }); return; }
    if (reassignForm.open_at && reassignForm.close_at && new Date(reassignForm.open_at) >= new Date(reassignForm.close_at)) {
      setDialog({ type: 'error', message: 'Waktu tutup harus setelah waktu buka.' }); return;
    }
    let resolvedTargetIds: string[] | null = null;
    if (reassignForm.target_mode === 'role') {
      resolvedTargetIds = teamUsers
        .filter(u => reassignForm.target_roles.includes((u.role ?? '').toLowerCase()))
        .map(u => u.id);
    } else if (reassignForm.target_mode === 'user') {
      resolvedTargetIds = reassignForm.target_user_ids;
    } else if (reassignForm.target_mode === 'division') {
      resolvedTargetIds = teamUsers
        .filter(u => reassignForm.target_divisions.includes((u).sales_division ?? ''))
        .map(u => u.id);
    }
    setReassigning(true);
    const { error } = await supabase.from('lc_quiz_sessions').insert([{
      session_name    : reassignForm.session_name.trim(),
      material_id     : reassignSource.material_id,
      materi_name     : reassignSource.materi_name,
      question_ids    : reassignSource.question_ids ?? [],
      question_count  : reassignSource.question_count,
      timer_minutes   : reassignForm.timer_minutes || null,
      passing_grade   : reassignForm.passing_grade,
      allow_retake    : reassignForm.allow_retake,
      acak_soal       : reassignForm.acak_soal,
      is_active       : true,
      created_by      : user.id,
      target_user_ids : resolvedTargetIds,
      open_at         : reassignForm.open_at  ? new Date(reassignForm.open_at).toISOString()  : null,
      close_at        : reassignForm.close_at ? new Date(reassignForm.close_at).toISOString() : null,
      scheduled_at    : reassignForm.open_at  ? new Date(reassignForm.open_at).toISOString()  : null,
      session_type    : reassignSource.session_type ?? 'abcd',
    }]);
    setReassigning(false);
    if (error) { setDialog({ type: 'error', message: 'Error: ' + error.message }); return; }
    setShowReassign(false);
    load();
    setDialog({ type: 'success', message: `Quiz "${reassignForm.session_name}" berhasil di-assign ke target baru! ✅` });
  };

  return {
    cariAnggotaUlang, setCariAnggotaUlang, cariDivisiUlang, setCariDivisiUlang, showReassign, setShowReassign,
    reassignSource, reassignForm, setReassignForm, reassigning, openReassign, handleReassign,
  };
}
