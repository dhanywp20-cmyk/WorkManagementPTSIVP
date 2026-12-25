'use client';

import { useMemo, type Dispatch, type SetStateAction, useState } from 'react';
import { Reminder } from '../shared';
import { normalkanNama } from '@/lib/incentive/kelompok';
import { type JadwalRequest } from '../permintaan/RequestJadwalModal';

export interface ProyekLamaKonteks {
  emptyForm: Omit<Reminder, "id" | "created_at" | "created_by" | "wa_sent_h1">;
  reminders: Reminder[];
  setEditingReminder: Dispatch<SetStateAction<Reminder | null>>;
  setExtraDates: Dispatch<SetStateAction<string[]>>;
  setFormData: Dispatch<SetStateAction<Omit<Reminder, "id" | "created_at" | "created_by" | "wa_sent_h1">>>;
  setProyekLamaTerpilih: Dispatch<SetStateAction<Reminder[] | null>>;
  setShowFormModal: Dispatch<SetStateAction<boolean>>;
  setShowRequestModal: Dispatch<SetStateAction<boolean>>;
}

export function useProyekLama({
  emptyForm, reminders, setEditingReminder, setExtraDates, setFormData, setProyekLamaTerpilih, setShowFormModal,
  setShowRequestModal,
}: ProyekLamaKonteks) {
  const [langkahBuat, setLangkahBuat] = useState<'pilih' | 'cari' | null>(null);
  const [buatUntukGuest, setBuatUntukGuest] = useState(false);
  const [carianProyek, setCarianProyek] = useState('');
  const [praPilihProyek, setPraPilihProyek] = useState<Reminder | null>(null);
  const [praFillGuest, setPraFillGuest] = useState<Partial<JadwalRequest> | null>(null);

  const daftarProyekLama = useMemo(() => {
    const peta = new Map<string, Reminder>();
    for (const r of reminders) {
      const n = normalkanNama(r.project_name);
      if (!n) continue;
      const ada = peta.get(n);
      if (!ada || (r.created_at ?? '') > (ada.created_at ?? '')) peta.set(n, r);
    }
    return [...peta.values()].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));
  }, [reminders]);

  const hasilCarianProyek = useMemo(() => {
    const q = carianProyek.trim().toLowerCase();
    if (!q) return daftarProyekLama.slice(0, 20);
    return daftarProyekLama
      .filter(r => (r.project_name ?? '').toLowerCase().includes(q))
      .slice(0, 20);
  }, [daftarProyekLama, carianProyek]);

  const mulaiBuatReminder = () => {
    setBuatUntukGuest(false);
    setEditingReminder(null); setFormData(emptyForm); setExtraDates([]);
    setProyekLamaTerpilih(null); setPraFillGuest(null); setPraPilihProyek(null); setCarianProyek('');
    setLangkahBuat('pilih');
  };

  const mulaiRequestJadwal = () => {
    setBuatUntukGuest(true);
    setProyekLamaTerpilih(null); setPraFillGuest(null); setPraPilihProyek(null); setCarianProyek('');
    setLangkahBuat('pilih');
  };

  const konfirmasiProyekLama = () => {
    if (!praPilihProyek) return;
    const n = normalkanNama(praPilihProyek.project_name);
    const sebatch = reminders.filter(r => normalkanNama(r.project_name) === n);
    setProyekLamaTerpilih(sebatch);
    setLangkahBuat(null);

    if (buatUntukGuest) {
      setPraFillGuest({
        project_name: praPilihProyek.project_name || '',
        address: praPilihProyek.address ?? '',
        product: praPilihProyek.product ?? '',
        pic_name: praPilihProyek.pic_name ?? '',
        pic_phone: praPilihProyek.pic_phone ?? '',
        sales_division: praPilihProyek.sales_division || undefined,
        brand: (praPilihProyek.brand as JadwalRequest['brand']) ?? undefined,
      });
      setShowRequestModal(true);
      return;
    }

    setFormData(prev => ({
      ...prev,
      project_name: praPilihProyek.project_name || '',
      address: praPilihProyek.address ?? '',
      sales_name: praPilihProyek.sales_name ?? '',
      sales_division: praPilihProyek.sales_division ?? '',
      product: praPilihProyek.product ?? '',
      pic_name: praPilihProyek.pic_name ?? '',
      pic_phone: praPilihProyek.pic_phone ?? '',
      brand: praPilihProyek.brand ?? prev.brand,
    }));
    setShowFormModal(true);
  };
  return {
    daftarProyekLama, hasilCarianProyek, mulaiBuatReminder, mulaiRequestJadwal, konfirmasiProyekLama, langkahBuat,
    setLangkahBuat, buatUntukGuest, carianProyek, setCarianProyek, praPilihProyek, setPraPilihProyek, praFillGuest,
    setPraFillGuest,
  };
}
