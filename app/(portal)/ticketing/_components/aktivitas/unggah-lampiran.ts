import { compressImage } from '@/lib/dokumen/kompres-gambar';
import { pesanGalat } from '@/lib/galat/pesan';
import { supabase, supabaseServices } from '@/lib/supabase/klien';

const BUCKET = "ticket-photos";

export async function unggahLampiran(berkas: File, jenis: 'PDF' | 'foto', timServices: boolean) {
  try {
    const { storage } = timServices ? supabaseServices : supabase;
    const siap = berkas.type.startsWith('image/') ? await compressImage(berkas) : berkas;
    const ext = siap.name.split('.').pop()?.toLowerCase() ?? 'bin';
    const lokasi = `${jenis === 'PDF' ? 'reports' : 'photos'}/${Date.now()}.${ext}`;
    const { error } = await storage.from(BUCKET).upload(lokasi, siap, { cacheControl: '31536000' });
    if (error) throw error;
    return { url: storage.from(BUCKET).getPublicUrl(lokasi).data.publicUrl, name: berkas.name };
  } catch (e) {
    throw new Error(`Gagal mengunggah ${jenis}: ${pesanGalat(e)}`);
  }
}
