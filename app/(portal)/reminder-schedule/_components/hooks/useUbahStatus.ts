'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Status, Reminder, TeamUser, GuestUser, INCENTIVE_TRIGGER_CATEGORIES } from '../shared';
import { supabase } from '@/lib/supabase/klien';
import { compressImage } from '@/lib/dokumen/kompres-gambar';
import { efekPeramban } from '@/lib/efek/peramban';
import { ubahStatusJadwal } from '@/lib/jadwal/status';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';

export interface UbahStatusKonteks {
  currentUser: TeamUser | null;
  detailReminder: Reminder | null;
  fetchRemindersQuiet: (user?: TeamUser | null) => Promise<void>;
  guestUsers: GuestUser[];
  notify: (type: "success" | "error", msg: string) => void;
  pendingStatus: Status | null;
  reminders: Reminder[];
  setBastDate: Dispatch<SetStateAction<string>>;
  setControllerBrand: Dispatch<SetStateAction<"cue" | "extron" | "wyrestorm" | null>>;
  setDetailReminder: Dispatch<SetStateAction<Reminder | null>>;
  setDisplayType: Dispatch<SetStateAction<"led" | "lcd" | "mix" | null>>;
  setInstallerDaerah: Dispatch<SetStateAction<string>>;
  setInstallerName: Dispatch<SetStateAction<string>>;
  setInstallerUserId: Dispatch<SetStateAction<string | null>>;
  setModeEditSaja: Dispatch<SetStateAction<boolean>>;
  setModePenyelesaian: Dispatch<SetStateAction<"onsite" | "remote" | null>>;
  setPendingPhotoUrl: Dispatch<SetStateAction<string | undefined>>;
  setPendingStatus: Dispatch<SetStateAction<Status | null>>;
  setRequiresControllerAuto: Dispatch<SetStateAction<boolean>>;
  setRequiresMiddleware: Dispatch<SetStateAction<boolean>>;
  setShowModeModal: Dispatch<SetStateAction<boolean>>;
  setStatusPhoto: Dispatch<SetStateAction<File | null>>;
  setStatusPhotoPreview: Dispatch<SetStateAction<string | null>>;
  setUpdatingStatus: Dispatch<SetStateAction<boolean>>;
  statusPhoto: File | null;
}

export function useUbahStatus({
  currentUser, detailReminder, fetchRemindersQuiet, guestUsers, notify, pendingStatus, reminders, setBastDate,
  setControllerBrand, setDetailReminder, setDisplayType, setInstallerDaerah, setInstallerName, setInstallerUserId,
  setModeEditSaja, setModePenyelesaian, setPendingPhotoUrl, setPendingStatus, setRequiresControllerAuto,
  setRequiresMiddleware, setShowModeModal, setStatusPhoto, setStatusPhotoPreview, setUpdatingStatus, statusPhoto,
}: UbahStatusKonteks) {
  const handleStatusChange = async (id: string, status: Status, photoUrl?: string) => {
    const sebelum = reminders.find(r => r.id === id);

    const sebatch = sebelum?.batch_id
      ? reminders.filter(r => r.batch_id === sebelum.batch_id)
      : [];
    const hasil = await ubahStatusJadwal(supabase, efekPeramban, {
      id, status, sebelum, photoUrl,
      pelaku: currentUser, jumlahSebatch: sebatch.length, cadanganGuest: guestUsers,
      lapor: {
        tersimpan: () => notify('success', sebatch.length > 1
          ? `Status diperbarui untuk ${sebatch.length} tanggal sekaligus.`
          : 'Status diperbarui.'),
        formReview: nama => notify('success', `Form review otomatis dibuat untuk ${nama}.`),
      },
    });
    if (!hasil.ok) { notify('error', hasil.galat); return; }
    if (hasil.galatKabarHandler) notify('error', 'WA ke handler gagal dikirim. Status berhasil disimpan.');
    fetchRemindersQuiet();
    if (detailReminder?.id === id) setDetailReminder(prev => prev ? { ...prev, status } : null);
  };

  const handleConfirmStatusUpdate = async () => {
    if (!detailReminder || !pendingStatus) return;
    setUpdatingStatus(true);
    let photoUrl: string | undefined;
    if (statusPhoto) {
      const compressed = await compressImage(statusPhoto);
      const ext = compressed.name.split('.').pop();
      const fileName = `completion_${detailReminder.id}_${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('reminder-photos')
        .upload(fileName, compressed, { upsert: false, cacheControl: '31536000' });
      if (upErr) {
        notify('error', 'Gagal upload foto: ' + upErr.message);
        setUpdatingStatus(false);
        return;
      }
      const { data: urlData } = supabase.storage.from('reminder-photos').getPublicUrl(fileName);
      photoUrl = urlData?.publicUrl;
    }

    const isIncentiveCat = (INCENTIVE_TRIGGER_CATEGORIES as readonly string[]).includes(detailReminder.category);
    if (pendingStatus === 'done' && isIncentiveCat) {
      setModeEditSaja(false);
      setPendingPhotoUrl(photoUrl);
      setModePenyelesaian(null);
      setInstallerName('');
      setInstallerUserId(null);
      setInstallerDaerah('');
      setBastDate(tanggalLokal());
      setDisplayType(null);
      setRequiresMiddleware(false);
      setRequiresControllerAuto(false);
      setControllerBrand(null);
      setUpdatingStatus(false);
      setShowModeModal(true);
      return;
    }

    await handleStatusChange(detailReminder.id, pendingStatus, photoUrl);
    setPendingStatus(null);
    setStatusPhoto(null);
    setStatusPhotoPreview(null);
    setUpdatingStatus(false);
  };
  return { handleStatusChange, handleConfirmStatusUpdate };
}
