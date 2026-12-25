import { supabase } from '@/lib/supabase/klien';
import { compressImage } from '@/lib/dokumen/kompres-gambar';
import type { RoomDetail } from '../shared';

export interface TujuanLampiran {
  idRequest: string;
  pengunggah: string;
  namaAman: (nama: string) => string;
}

const EMBER = 'project-files';

async function unggah({ idRequest, namaAman }: TujuanLampiran, awalan: string, berkas: File): Promise<string | null> {
  const lokasi = `project-files/${idRequest}/${awalan}-${Date.now()}-${namaAman(berkas.name)}`;
  const { error } = await supabase.storage.from(EMBER).upload(lokasi, berkas, { cacheControl: '31536000', upsert: false });
  return error ? null : supabase.storage.from(EMBER).getPublicUrl(lokasi).data.publicUrl;
}

async function lampirkanFoto(tujuan: TujuanLampiran, foto: File, label?: string) {
  const berkas = await compressImage(foto);
  const url = await unggah(tujuan, label ? `survey-${label}` : 'survey', berkas);
  if (!url) return;
  await supabase.from('project_attachments').insert([{
    request_id: tujuan.idRequest, message_id: null, file_name: label ? `[${label}] ${foto.name}` : foto.name,
    file_url: url, file_type: berkas.type, file_size: berkas.size, uploaded_by: tujuan.pengunggah,
  }]);
}

async function versiBoqBerikutnya(idRequest: string): Promise<number> {
  const { data } = await supabase.from('project_attachments').select('revision_version')
    .eq('request_id', idRequest).eq('attachment_category', 'boq')
    .order('revision_version', { ascending: false }).limit(1);
  return (data?.[0]?.revision_version || 0) + 1;
}

async function catatBoq(tujuan: TujuanLampiran, berkas: File, url: string, namaBerkas: string, versi: number) {
  await supabase.from('project_attachments').insert([{
    request_id: tujuan.idRequest, message_id: null, file_name: namaBerkas,
    file_url: url, file_type: berkas.type, file_size: berkas.size,
    uploaded_by: tujuan.pengunggah, attachment_category: 'boq', revision_version: versi,
  }]);
}

export async function lampirkanFotoSurvey(tujuan: TujuanLampiran, foto: File[]) {
  for (const f of foto) await lampirkanFoto(tujuan, f);
}

export async function lampirkanBoqAwal(tujuan: TujuanLampiran, berkas: File) {
  const url = await unggah(tujuan, 'boq-initial', berkas);
  if (url) await catatBoq(tujuan, berkas, url, berkas.name, 1);
}

function labelRuangan(ruangan: RoomDetail[], idRuangan: string): string {
  const i = ruangan.findIndex(r => r.id === idRuangan);
  return i >= 0 ? `room${i + 2}` : idRuangan.slice(0, 6);
}

export async function lampirkanFotoRuangan(tujuan: TujuanLampiran, ruangan: RoomDetail[], peta: Record<string, File[]>) {
  for (const [idRuangan, foto] of Object.entries(peta)) {
    const label = labelRuangan(ruangan, idRuangan);
    for (const f of foto) await lampirkanFoto(tujuan, f, label);
  }
}

export async function lampirkanBoqRuangan(tujuan: TujuanLampiran, ruangan: RoomDetail[], peta: Record<string, File | null>) {
  for (const [idRuangan, berkas] of Object.entries(peta)) {
    if (!berkas) continue;
    const label = labelRuangan(ruangan, idRuangan);
    const url = await unggah(tujuan, `boq-${label}`, berkas);
    if (url) await catatBoq(tujuan, berkas, url, `[${label}] ${berkas.name}`, await versiBoqBerikutnya(tujuan.idRequest));
  }
}
