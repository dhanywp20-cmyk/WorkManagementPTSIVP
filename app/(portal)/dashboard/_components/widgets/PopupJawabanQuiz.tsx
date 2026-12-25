'use client';
import dynamic from 'next/dynamic';
import { Modal } from '@/components';
import type { User } from '../shared';
import { InlineSpinner } from '@/components/ui/LoadingScreen';

const UserAnswerReview = dynamic(
  () => import('@/app/(portal)/learning-center/_components/penilaian/UserAnswerReview').then(m => m.UserAnswerReview),
  {
    ssr: false,
    loading: () => (
      <InlineSpinner label="Memuat jawaban…" />
    ),
  }
);

export function PopupJawabanQuiz({ user, attemptId, onClose }: {
  user: User; attemptId: string; onClose: () => void;
}) {
  return (
    <Modal buka onTutup={onClose} judul="📋 Detail Jawaban Quiz" ikon="🎓" ukuran="xl">
      <div className="-mx-5 -my-4">
        <UserAnswerReview user={user} onBack={onClose} isAdminView={false} autoOpenAttemptId={attemptId} />
      </div>
    </Modal>
  );
}
