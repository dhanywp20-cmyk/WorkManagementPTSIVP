import { supabase } from '@/lib/supabase/klien';
import { cobaIdentitas, idDariNama, tanpaIdentitas } from '@/lib/pengguna/identitas';
import type { RoomDetail, User } from '../shared';
import type { InitialFormType } from '../form-baru/NewFormModal';
import type { RutePersetujuan } from './rute-persetujuan';

export interface PilihanSales {
  id: string;
  full_name: string;
  username: string;
  sales_division?: string;
  is_internal_sales?: boolean;
}

interface BahanRequest {
  form: InitialFormType;
  ruangan: RoomDetail[];
  targetSelesai: string;
  rute: RutePersetujuan;
  pengguna: User;
  isPTS: boolean;
  salesInternal: boolean;
  daftarSales: PilihanSales[];
}

export function periksaIsian(form: InitialFormType, ruangan: RoomDetail[], targetSelesai: string): string | null {
  if (!form.project_name.trim()) return 'Nama Project wajib diisi.';
  if (ruangan.length === 0) {
    if (form.kebutuhan.length === 0 && !form.kebutuhan_other.trim()) return 'Pilih minimal satu Kategori Kebutuhan.';
    if (form.solution_product.length === 0 && !form.solution_other.trim()) return 'Pilih minimal satu Solution Product.';
  } else {
    const kosong = ruangan.findIndex(r => r.kebutuhan.length === 0 && !r.kebutuhan_other.trim());
    if (kosong >= 0) return `Pilih Kebutuhan untuk Ruangan ${kosong + 2}.`;
  }
  return targetSelesai ? null : 'Target Selesai wajib diisi.';
}

function salesPemilik({ form, pengguna, isPTS, salesInternal, daftarSales }: BahanRequest) {
  if (isPTS || (salesInternal && form.sales_name.trim())) {
    return {
      sales_name: form.sales_name.trim(),
      sales_division: form.sales_division?.trim() || '',
      sales_user_id: idDariNama(daftarSales, form.sales_name),
    };
  }
  return {
    sales_name: (pengguna.full_name || form.sales_name).trim(),
    sales_division: (pengguna.sales_division || form.sales_division || '').trim(),
    sales_user_id: pengguna.id ?? null,
  };
}

function susunRequest(bahan: BahanRequest) {
  const { form, ruangan, targetSelesai, rute, pengguna } = bahan;
  return {
    project_name: form.project_name.trim(), room_name: form.room_name.trim(),
    project_location: form.project_location.trim(),
    ...salesPemilik(bahan),
    kebutuhan: form.kebutuhan, kebutuhan_other: form.kebutuhan_other.trim(),
    solution_product: form.solution_product, solution_other: form.solution_other.trim(),
    layout_signage: form.layout_signage, jaringan_cms: form.jaringan_cms,
    jumlah_input: form.jumlah_input.trim(), jumlah_output: form.jumlah_output.trim(),
    source: form.source, source_other: form.source_other.trim(),
    camera_conference: form.camera_conference, camera_jumlah: form.camera_jumlah.trim(), camera_tracking: form.camera_tracking,
    audio_system: form.audio_system, audio_mixer: form.audio_mixer, audio_detail: form.audio_detail,
    wallplate_input: form.wallplate_input, wallplate_jumlah: form.wallplate_jumlah.trim(),
    tabletop_input: form.tabletop_input, tabletop_jumlah: form.tabletop_jumlah.trim(),
    wireless_presentation: form.wireless_presentation, wireless_mode: form.wireless_mode, wireless_dongle: form.wireless_dongle,
    controller_automation: form.controller_automation, controller_type: form.controller_type,
    ukuran_ruangan: form.ukuran_ruangan.trim(), suggest_tampilan: form.suggest_tampilan.trim(),
    keterangan_lain: form.keterangan_lain.trim(),
    requester_id: pengguna.id, requester_name: pengguna.full_name, status: 'pending' as const,
    due_date: targetSelesai || null,
    rooms: ruangan,
    routing_status: rute.status,
    internal_sales_id: rute.idInternal,
    ...(rute.brand ? { internal_sales_id_2: rute.idInternal2, brand: rute.brand } : {}),
  };
}

const susunBrandRuangan = (form: InitialFormType) => ({
  brand_display: form.brand_display || null,
  brand_display_pic_id: form.brand_display_pic_id || null,
  brand_display_pic_name: form.brand_display_pic_name || null,
  brand_display_2: form.brand_display_2 || null,
  brand_display_2_pic_id: form.brand_display_2_pic_id || null,
  brand_display_2_pic_name: form.brand_display_2_pic_name || null,
  brand_middleware: form.brand_middleware || null,
  brand_middleware_pic_id: form.brand_middleware_pic_id || null,
  brand_middleware_pic_name: form.brand_middleware_pic_name || null,
});

export async function simpanRequest(bahan: BahanRequest) {
  const isi = susunRequest(bahan);
  const brandRuangan = susunBrandRuangan(bahan.form);
  let hasil = await cobaIdentitas(async pakaiUuid => await supabase.from('project_requests')
    .insert([{ ...(pakaiUuid ? isi : tanpaIdentitas(isi)), ...brandRuangan }]).select().single());
  if (hasil.error) {
    hasil = await cobaIdentitas(async pakaiUuid => await supabase.from('project_requests')
      .insert([pakaiUuid ? isi : tanpaIdentitas(isi)]).select().single());
  }
  return { ...hasil, isi };
}
