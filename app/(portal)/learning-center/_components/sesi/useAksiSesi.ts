'use client';

import type { Dispatch, SetStateAction } from 'react';
import { logAudit } from '@/lib/audit/catat';
import { supabase, QuizSession, User, DialogState } from '../shared';

export interface AksiSesiParams {
  setDialog: Dispatch<SetStateAction<DialogState>>;
  load: () => Promise<void>;
  user: User;
}

export function useAksiSesi({ setDialog, load, user }: AksiSesiParams) {
  const toggleActive = async (id: string, current: boolean) => {
    const { data, error } = await supabase.from('lc_quiz_sessions').update({ is_active: !current }).eq('id', id).select('id');
    if (error || !data || data.length === 0) {
      setDialog({ type: 'error', message: 'Gagal mengubah status sesi.' });
      return;
    }
    load();
  };

  const handleResend = (session: QuizSession) => {
    setDialog({
      type: 'confirm',
      title: '🔄 Kirim Ulang Sesi Quiz',
      message: `Buat salinan baru dari "${session.session_name}" dengan pengaturan yang sama? Sesi baru akan langsung aktif sehingga peserta dapat mengerjakan kembali.`,
      confirmLabel: 'Kirim Ulang',
      onConfirm: async () => {
        const { error } = await supabase.from('lc_quiz_sessions').insert([{
          session_name    : session.session_name + ' (Ulang)',
          material_id     : session.material_id,
          materi_name     : session.materi_name,
          question_ids    : session.question_ids ?? [],
          question_count  : session.question_count,
          timer_minutes   : session.timer_minutes,
          passing_grade   : session.passing_grade,
          allow_retake    : session.allow_retake,
          acak_soal       : session.acak_soal ?? false,
          is_active       : true,
          created_by      : user.id,
          target_user_ids : session.target_user_ids ?? null,
          session_type    : session.session_type ?? 'abcd',
        }]);
        if (error) {
          setDialog({ type: 'error', title: 'Gagal', message: 'Gagal menduplikasi sesi: ' + error.message });
          return;
        }
        load();
        setDialog({ type: 'success', message: 'Sesi berhasil dikirim ulang dan sudah aktif.' });
      },
    });
  };

  const handleDelete = (id: string) => {
    setDialog({
      type: 'confirm', title: 'Hapus Sesi Quiz',
      message: 'Sesi quiz dan semua jawaban akan dihapus permanen. Lanjutkan?',
      confirmLabel: 'Hapus',
      onConfirm: async () => {
        const { data: attempts } = await supabase
          .from('lc_quiz_attempts')
          .select('id')
          .eq('quiz_session_id', id);

        if (attempts && attempts.length > 0) {
          const attemptIds = attempts.map((a) => a.id);
          await supabase.from('lc_answers').delete().in('attempt_id', attemptIds);
        }

        await supabase.from('lc_quiz_attempts').delete().eq('quiz_session_id', id);

        const { error } = await supabase.from('lc_quiz_sessions').delete().eq('id', id);
        if (error) {
          setDialog({ type: 'error', title: 'Gagal Menghapus', message: 'Error: ' + error.message });
          return;
        }
        void logAudit({ user_id: user.id, user_name: user.full_name ?? '', action: 'delete', module: 'learning-center', target_id: id, notes: 'Hapus sesi quiz' });
        load();
      },
    });
  };

  return { toggleActive, handleResend, handleDelete };
}
