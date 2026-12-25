'use client';

import type { TablesUpdate } from '@/types/database';
import { TechNote, TechNoteHistory } from './shared';
import { KATEGORI_FOLDER, linkOneDriveSah } from '@/lib/tech-note/aturan';
import { supabase } from '@/lib/supabase/klien';
import { logAudit } from '@/lib/audit/catat';
import { createNotification, createNotificationForAdmins } from '@/lib/notifikasi/dalam-aplikasi';
import { sendWANotif } from '@/lib/wa/inti';
import { appLink } from '@/lib/sistem/app-url';
import React from 'react';
import { type ConfirmState } from '@/components';
import type { PenggunaPortal as User } from '@/lib/pengguna/tipe';

export interface AksiTechNoteKonteks {
  approvalForm: { action: string; note: string; };
  approveModal: TechNote | null;
  beritahu: (type: "success" | "error", msg: string) => void;
  canManage: boolean;
  currentUser: User | null;
  editingNote: TechNote | null;
  fetchFolders: () => Promise<void>;
  fetchNotes: () => Promise<void>;
  folderForm: { name: string; icon: string; color: string; parent_id: string; category: string; };
  setApprovalForm: React.Dispatch<React.SetStateAction<{ action: string; note: string; }>>;
  setApproveModal: React.Dispatch<React.SetStateAction<TechNote | null>>;
  setConfirmState: React.Dispatch<React.SetStateAction<ConfirmState | null>>;
  setDetailHistory: React.Dispatch<React.SetStateAction<TechNoteHistory[]>>;
  setDetailNote: React.Dispatch<React.SetStateAction<TechNote | null>>;
  setEditingNote: React.Dispatch<React.SetStateAction<TechNote | null>>;
  setFolderForm: React.Dispatch<React.SetStateAction<{ name: string; icon: string; color: string; parent_id: string; category: string; }>>;
  setSaving: React.Dispatch<React.SetStateAction<boolean>>;
  setShowFolderModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowUploadModal: React.Dispatch<React.SetStateAction<boolean>>;
  setUploadForm: React.Dispatch<React.SetStateAction<{ title: string; description: string; product: string; one_drive_link: string; folder_id: string; tags: string; }>>;
  uploadForm: { title: string; description: string; product: string; one_drive_link: string; folder_id: string; tags: string; };
  uploadSnapshotRef: React.RefObject<{ title: string; description: string; product: string; one_drive_link: string; folder_id: string; tags: string; } | null>;
}

export function useAksiTechNote({
  approvalForm, approveModal, beritahu, canManage, currentUser, editingNote, fetchFolders, fetchNotes, folderForm,
  setApprovalForm, setApproveModal, setConfirmState, setDetailHistory, setDetailNote, setEditingNote, setFolderForm,
  setSaving, setShowFolderModal, setShowUploadModal, setUploadForm, uploadForm, uploadSnapshotRef,
}: AksiTechNoteKonteks) {
  const openDetail = async (tn: TechNote) => {
    setDetailNote(tn);
    const { data } = await supabase.from('tech_note_history').select('*').eq('tech_note_id', tn.id).order('created_at');
    setDetailHistory((data ?? []) as TechNoteHistory[]);
  };

  const saveFolder = async () => {
    if (!folderForm.name.trim()) return;
    setSaving(true);
    const dasar = {
      name: folderForm.name.trim(),
      icon: KATEGORI_FOLDER.find(k => k.value === folderForm.category)?.icon ?? '📄',
      color: folderForm.color, parent_id: folderForm.parent_id || null,
      created_by: currentUser?.full_name ?? 'Admin',
    };
    let { error } = await supabase.from('tech_note_folders')
      .insert({ ...dasar, category: folderForm.category });
    if (error) {
      ({ error } = await supabase.from('tech_note_folders').insert(dasar));
    }
    setSaving(false);
    if (error) { beritahu('error', 'Gagal membuat folder: ' + error.message); return; }
    setFolderForm({ name:'', icon:'🖥️', color:'#ec4899', parent_id:'', category:'display' });
    setShowFolderModal(false); fetchFolders();
  };

  const bukaEditNote = (n: TechNote) => {
    const form = {
      title: n.title ?? '', description: n.description ?? '', product: n.product ?? '',
      one_drive_link: n.one_drive_link ?? '', folder_id: n.folder_id ?? '',
      tags: (n.tags ?? []).join(', '),
    };
    setUploadForm(form);
    uploadSnapshotRef.current = form;
    setEditingNote(n);
    setShowUploadModal(true);
  };

  const hapusNote = (n: TechNote) => {
    setConfirmState({
      message: `Hapus tech note "${n.title}"?`,
      description: 'Riwayat review-nya ikut terhapus. Tindakan ini tidak bisa dibatalkan.',
      danger: true, confirmLabel: 'Hapus',
      onConfirm: async () => {
        await supabase.from('tech_note_history').delete().eq('tech_note_id', n.id);
        const { data: terhapus, error } = await supabase.from('tech_notes').delete().eq('id', n.id).select('id');
        if (error || !terhapus || terhapus.length === 0) {
          beritahu('error', error ? 'Gagal menghapus: ' + error.message : 'Gagal menghapus (tidak punya akses). Riwayatnya sudah terhapus - hubungi admin.');
          return;
        }
        void logAudit({
          user_id: currentUser?.id ?? '', user_name: currentUser?.full_name ?? '',
          action: 'delete', module: 'tech-note', target_id: n.id, target_name: n.title,
        });
        setDetailNote(null);
        fetchNotes();
      },
    });
  };

  const submitTechNote = async () => {
    if (!uploadForm.title.trim() || !uploadForm.folder_id || !linkOneDriveSah(uploadForm.one_drive_link) || !currentUser) return;
    setSaving(true);
    const now = new Date().toISOString();
    const tags = uploadForm.tags.split(',').map(s=>s.trim()).filter(Boolean);

    if (editingNote) {
      const resubmit = !canManage && (editingNote.status === 'revision' || editingNote.status === 'rejected');
      const payload: TablesUpdate<'tech_notes'> = {
        title: uploadForm.title.trim(), description: uploadForm.description.trim(),
        folder_id: uploadForm.folder_id, one_drive_link: uploadForm.one_drive_link.trim(),
        product: uploadForm.product.trim(), tags,
      };
      if (resubmit) { payload.status = 'pending'; payload.submitted_at = now; }
      const { data: terubah, error } = await supabase.from('tech_notes').update(payload).eq('id', editingNote.id).select('id');
      setSaving(false);
      if (error) { beritahu('error', 'Gagal menyimpan: ' + error.message); return; }
      if (!terubah || terubah.length === 0) {
        beritahu('error', 'Gagal menyimpan: akun ini tidak punya akses mengubah tech note tersebut.');
        return;
      }
      await supabase.from('tech_note_history').insert({
        tech_note_id: editingNote.id, action: resubmit ? 'resubmitted' : 'edited',
        performed_by: currentUser.id, performed_by_name: currentUser.full_name,
        note: (resubmit ? 'Diajukan ulang setelah diperbaiki' : `Detail disunting oleh ${canManage ? 'pengelola' : 'penulis'}`)
          + (uploadForm.one_drive_link.trim() !== (editingNote.one_drive_link ?? '').trim() ? ' · link file diperbarui' : ''),
        created_at: now,
      });
      void logAudit({
        user_id: currentUser.id, user_name: currentUser.full_name ?? '',
        action: 'update', module: 'tech-note', target_id: editingNote.id,
        target_name: uploadForm.title.trim(),
      });
      if (resubmit) {
        void createNotificationForAdmins({
          type: 'system',
          title: `🔁 Tech Note diajukan ulang`,
          body: `"${uploadForm.title.trim()}" oleh ${currentUser.full_name} - perlu direview lagi`,
          action_url: '/tech-note',
          ref_id: editingNote.id,
          created_by: currentUser.full_name ?? '',
        });
      }
      setUploadForm({ title:'', description:'', product:'', one_drive_link:'', folder_id:'', tags:'' });
      setEditingNote(null); setShowUploadModal(false); setDetailNote(null); fetchNotes();
      return;
    }

    const { data: inserted, error: galatBuat } = await supabase.from('tech_notes').insert({
      title: uploadForm.title.trim(), description: uploadForm.description.trim(),
      folder_id: uploadForm.folder_id, author_id: currentUser.id, author_name: currentUser.full_name,
      one_drive_link: uploadForm.one_drive_link.trim(), product: uploadForm.product.trim(),
      tags, status:'pending', submitted_at: now, team_type: currentUser.team_type ?? '',
    }).select('id').single();
    if (galatBuat || !inserted) {
      setSaving(false);
      beritahu('error', 'Gagal mengunggah tech note: ' + (galatBuat?.message ?? 'tidak ada data yang tersimpan.'));
      return;
    }
    if (inserted && (inserted as { id:string }).id) {
      await supabase.from('tech_note_history').insert({
        tech_note_id: (inserted as { id:string }).id, action:'submitted',
        performed_by: currentUser.id, performed_by_name: currentUser.full_name,
        note:'Submitted for review', created_at: now,
      });
    }
    if (inserted && (inserted as { id:string }).id) {
      const noteId = (inserted as { id:string }).id;
      void logAudit({ user_id: currentUser.id, user_name: currentUser.full_name ?? '', action: 'create', module: 'tech-note', target_id: noteId, target_name: uploadForm.title.trim() });
      void createNotificationForAdmins({
        type: 'system',
        title: `📄 Tech Note baru menunggu review`,
        body: `"${uploadForm.title.trim()}" oleh ${currentUser.full_name}`,
        action_url: '/tech-note',
        ref_id: noteId,
        created_by: currentUser.full_name ?? '',
      });
    }
    setUploadForm({ title:'', description:'', product:'', one_drive_link:'', folder_id:'', tags:'' });
    setSaving(false); setShowUploadModal(false); fetchNotes();
  };

  const submitApproval = async () => {
    if (!approveModal || !currentUser) return;
    setSaving(true);
    const now = new Date().toISOString();
    const newStatus = approvalForm.action === 'approved' ? 'approved' : approvalForm.action === 'rejected' ? 'rejected' : 'revision';
    const { data: terubah, error: galatUbah } = await supabase.from('tech_notes')
      .update({ status:newStatus, reviewed_at:now,
        reviewed_by:currentUser.id, reviewed_by_name:currentUser.full_name,
        review_note:approvalForm.note||null })
      .eq('id',approveModal.id).select('id');
    if (galatUbah || !terubah || terubah.length === 0) {
      setSaving(false);
      beritahu('error', 'Gagal menyimpan keputusan review. Coba lagi atau hubungi admin.');
      return;
    }
    await supabase.from('tech_note_history').insert({
      tech_note_id:approveModal.id, action:approvalForm.action,
      performed_by:currentUser.id, performed_by_name:currentUser.full_name,
      note:approvalForm.note||null, created_at:now,
    });
    void logAudit({
      user_id: currentUser.id,
      user_name: currentUser.full_name ?? '',
      action: approvalForm.action === 'approved' ? 'approve' : 'reject',
      module: 'tech-note',
      target_id: approveModal.id,
      target_name: approveModal.title,
      notes: approvalForm.note || undefined,
    });
    if (approveModal.author_id) {
      const actionLabel = approvalForm.action === 'approved' ? '✅ Disetujui' : approvalForm.action === 'rejected' ? '❌ Ditolak' : '🔄 Perlu Revisi';
      void createNotification({
        user_id: approveModal.author_id,
        type: 'system',
        title: `📄 Tech Note ${actionLabel}`,
        body: `"${approveModal.title}" - ${approvalForm.note || 'Tanpa catatan'}`,
        action_url: '/tech-note',
        ref_id: approveModal.id,
        created_by: currentUser.full_name ?? '',
      });

      try {
        const { data: penulis } = await supabase.from('users')
          .select('full_name, phone_number').eq('id', approveModal.author_id).maybeSingle();
        if (penulis?.phone_number) {
          void sendWANotif({
            type: 'reminder_wa',
            target: penulis.phone_number,
            message: [
              `📄 *TECH NOTE ${actionLabel.replace(/^[^\s]+\s/, '').toUpperCase()}*`,
              '━━━━━━━━━━━━━━━━━━',
              `Halo *${penulis.full_name}*, catatan teknis Anda sudah direview oleh *${currentUser.full_name}*:`,
              `📌 *Judul  :* ${approveModal.title}`,
              `📝 *Catatan:* ${approvalForm.note || 'Tanpa catatan'}`,
              '━━━━━━━━━━━━━━━━━━',
              approvalForm.action === 'approved'
                ? 'Catatan sudah tersedia untuk seluruh tim.'
                : 'Silakan ditindaklanjuti lalu ajukan kembali.',
              `🔗 ${appLink('/tech-note')}`,
            ].join('\n'),
          });
        }
      } catch {  }
    }
    setSaving(false); setApproveModal(null); setDetailNote(null);
    setApprovalForm({ action:'approved', note:'' }); fetchNotes();
  };
  return { openDetail, saveFolder, bukaEditNote, hapusNote, submitTechNote, submitApproval };
}
