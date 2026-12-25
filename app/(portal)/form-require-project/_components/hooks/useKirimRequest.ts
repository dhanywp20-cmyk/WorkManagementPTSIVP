'use client';

import { useState } from 'react';
import { penerimaAdminBernomor } from '@/lib/notifikasi/penerima-admin';
import type { RoomDetail, User } from '../shared';
import type { InitialFormType } from '../form-baru/NewFormModal';
import { periksaIsian, simpanRequest, type PilihanSales } from '../kirim/data-request';
import {
  catatRequestBaru, kabariAdmin, kabariDalamAplikasi, kabariPICBrand, kabariReviewer, kabariTembusanDivisi,
  type KabarRequest,
} from '../kirim/kabar-request';
import {
  lampirkanBoqAwal, lampirkanBoqRuangan, lampirkanFotoRuangan, lampirkanFotoSurvey, type TujuanLampiran,
} from '../kirim/lampiran-awal';
import { muatSalesInternal, tentukanRute } from '../kirim/rute-persetujuan';

export interface KirimRequestKonteks {
  currentUser: User;
  fetchRequests: () => Promise<void>;
  initialForm: InitialFormType;
  isPTS: boolean;
  myIsInternalSales: boolean;
  notify: (type: "success" | "error" | "info", msg: string) => void;
  salesGuestUsers: PilihanSales[];
  toStorageSafeName: (name: string) => string;
}

export function useKirimRequest({
  currentUser, fetchRequests, initialForm, isPTS, myIsInternalSales, notify, salesGuestUsers, toStorageSafeName,
}: KirimRequestKonteks) {
  const [showNewFormModal, setShowNewFormModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<InitialFormType>(initialForm);
  const [dueDateForm, setDueDateForm] = useState('');
  const [surveyPhotos, setSurveyPhotos] = useState<File[]>([]);
  const [surveyPhotosPreviews, setSurveyPhotosPreviews] = useState<string[]>([]);
  const [boqFormFile, setBoqFormFile] = useState<File | null>(null);
  const [rooms, setRooms] = useState<RoomDetail[]>([]);
  const [roomPhotoMap, setRoomPhotoMap] = useState<Record<string, File[]>>({});
  const [boqRoomMap, setBoqRoomMap] = useState<Record<string, File | null>>({});

  const lampirkanBerkasUtama = async (tujuan: TujuanLampiran) => {
    try { await lampirkanFotoSurvey(tujuan, surveyPhotos); }
    catch { notify('error', 'Request berhasil dikirim, tapi sebagian foto survey gagal diupload. Upload manual lewat detail request setelah ini.'); }
    if (!boqFormFile) return;
    try { await lampirkanBoqAwal(tujuan, boqFormFile); }
    catch { notify('error', 'Request berhasil dikirim, tapi file BOQ awal gagal diupload. Upload manual lewat detail request setelah ini.'); }
  };

  const kabariPihakTerkait = async (kabar: KabarRequest, tujuan: TujuanLampiran) => {
    kabariDalamAplikasi(kabar);
    const admin = await penerimaAdminBernomor();
    if (!admin.length) return;
    await (kabar.rute.status === 'internal_review' ? kabariReviewer(kabar, admin) : kabariAdmin(kabar, admin));
    try { await kabariTembusanDivisi(kabar); } catch { }
    try { await lampirkanFotoRuangan(tujuan, rooms, roomPhotoMap); } catch { }
    try { await lampirkanBoqRuangan(tujuan, rooms, boqRoomMap); } catch { }
    try { await kabariPICBrand(kabar, rooms); } catch { }
  };

  const kosongkanForm = () => {
    setForm(initialForm); setDueDateForm(''); setSurveyPhotos([]); setSurveyPhotosPreviews([]); setBoqFormFile(null);
    setRooms([]); setRoomPhotoMap({}); setBoqRoomMap({});
    setShowNewFormModal(false);
  };

  const handleSubmitForm = async () => {
    const kurang = periksaIsian(form, rooms, dueDateForm);
    if (kurang) { notify('error', kurang); return; }
    setSubmitting(true);
    try {
      const hasil = await tentukanRute(form, currentUser, isPTS);
      if ('galat' in hasil) { notify('error', hasil.galat); return; }
      const { rute } = hasil;
      const salesInternal = await muatSalesInternal(rute);
      const { data, error, isi } = await simpanRequest({
        form, ruangan: rooms, targetSelesai: dueDateForm, rute, pengguna: currentUser,
        isPTS, salesInternal: myIsInternalSales, daftarSales: salesGuestUsers,
      });
      if (error) { notify('error', 'Gagal submit form: ' + error.message); return; }
      if (data?.id) {
        const kabar: KabarRequest = { idRequest: data.id, form, pengguna: currentUser, rute, salesInternal };
        const tujuan: TujuanLampiran = { idRequest: data.id, pengunggah: currentUser.full_name, namaAman: toStorageSafeName };
        await catatRequestBaru(kabar, isi);
        await lampirkanBerkasUtama(tujuan);
        await kabariPihakTerkait(kabar, tujuan);
      }
      notify('success', rute.status === 'internal_review'
        ? `✅ Form berhasil dikirim! ⏳ Menunggu review ${salesInternal[0]?.full_name ?? 'Sales Internal'} terlebih dahulu.`
        : '✅ Form berhasil dikirim! ⏳ Menunggu approval dari Superadmin.');
      kosongkanForm();
      fetchRequests();
    } catch { notify('error', 'Terjadi kesalahan tidak terduga. Coba lagi.'); }
    finally { setSubmitting(false); }
  };

  return {
    handleSubmitForm, showNewFormModal, setShowNewFormModal, submitting, form, setForm, dueDateForm, setDueDateForm,
    surveyPhotos, setSurveyPhotos, surveyPhotosPreviews, setSurveyPhotosPreviews, boqFormFile, setBoqFormFile, rooms,
    setRooms, roomPhotoMap, setRoomPhotoMap, boqRoomMap, setBoqRoomMap,
  };
}
