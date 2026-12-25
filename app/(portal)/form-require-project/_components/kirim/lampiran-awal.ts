import { supabase } from '@/lib/supabase/klien';
import { compressImage } from '@/lib/dokumen/kompres-gambar';
import type { RoomDetail } from '../shared';

export interface TujuanLampiran {
  idRequest: string;
  pengunggah: string;
  namaAman: (nama: string) => string;
}

export interface BerkasRequest {
  fotoSurvey: File[];
  boqAwal: File | null;
  ruangan: RoomDetail[];
  fotoRuangan: Record<string, File[]>;
  boqRuangan: Record<string, File | null>;
}

const EMBER = 'project-files';

async function unggah({ idRequest, namaAman }: TujuanLampiran, awalan: string, berkas: File): Promise<string> {
  const lokasi = `project-files/${idRequest}/${awalan}-${Date.now()}-${namaAman(berkas.name)}`;
  const { error } = await supabase.storage.from(EMBER).upload(lokasi, berkas, { cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return supabase.storage.from(EMBER).getPublicUrl(lokasi).data.publicUrl;
}

async function lampirkanFoto(tujuan: TujuanLampiran, foto: File, label?: string) {
  const berkas = await compressImage(foto);
  const url = await unggah(tujuan, label ? `survey-${label}` : 'survey', berkas);
  const { error } = await supabase.from('project_attachments').insert([{
    request_id: tujuan.idRequest, message_id: null, file_name: label ? `[${label}] ${foto.name}` : foto.name,
    file_url: url, file_type: berkas.type, file_size: berkas.size, uploaded_by: tujuan.pengunggah,
  }]);
  if (error) throw error;
}

async function versiBoqBerikutnya(idRequest: string): Promise<number> {
  const { data, error } = await supabase.from('project_attachments').select('revision_version')
    .eq('request_id', idRequest).eq('attachment_category', 'boq')
    .order('revision_version', { ascending: false }).limit(1);
  if (error) throw error;
  return (data?.[0]?.revision_version || 0) + 1;
}

async function lampirkanBoq(tujuan: TujuanLampiran, berkas: File, label?: string) {
  const versi = label ? await versiBoqBerikutnya(tujuan.idRequest) : 1;
  const url = await unggah(tujuan, label ? `boq-${label}` : 'boq-initial', berkas);
  const { error } = await supabase.from('project_attachments').insert([{
    request_id: tujuan.idRequest, message_id: null, file_name: label ? `[${label}] ${berkas.name}` : berkas.name,
    file_url: url, file_type: berkas.type, file_size: berkas.size, uploaded_by: tujuan.pengunggah,
    attachment_category: 'boq', revision_version: versi,
  }]);
  if (error) throw error;
}

export async function lampirkanSemua(tujuan: TujuanLampiran, berkas: BerkasRequest): Promise<string[]> {
  const gagal: string[] = [];
  const coba = async (nama: string, kerja: Promise<void>) => { try { await kerja; } catch { gagal.push(nama); } };

  for (const foto of berkas.fotoSurvey) await coba(foto.name, lampirkanFoto(tujuan, foto));
  if (berkas.boqAwal) await coba(berkas.boqAwal.name, lampirkanBoq(tujuan, berkas.boqAwal));
  for (const [i, ruang] of berkas.ruangan.entries()) {
    const label = `room${i + 2}`;
    for (const foto of berkas.fotoRuangan[ruang.id] ?? []) await coba(foto.name, lampirkanFoto(tujuan, foto, label));
    const boq = berkas.boqRuangan[ruang.id];
    if (boq) await coba(boq.name, lampirkanBoq(tujuan, boq, label));
  }
  return gagal;
}
