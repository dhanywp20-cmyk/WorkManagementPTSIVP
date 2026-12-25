import { penerimaAdminBernomor } from '@/lib/notifikasi/penerima-admin';
import type { RoomDetail } from '../shared';
import { kabariAdmin, kabariDalamAplikasi, kabariPICBrand, kabariReviewer, kabariTembusanDivisi, type KabarRequest } from './kabar-request';
import { lampirkanSemua, type BerkasRequest, type TujuanLampiran } from './lampiran-awal';

const MAKS_NAMA_DITAMPILKAN = 3;

async function kabariLewatPesan(kabar: KabarRequest, ruangan: RoomDetail[]) {
  const kabariPemeriksa = async () => {
    const admin = await penerimaAdminBernomor();
    await (kabar.rute.status === 'internal_review' ? kabariReviewer(kabar, admin) : kabariAdmin(kabar, admin));
  };
  for (const kirim of [kabariPemeriksa, () => kabariTembusanDivisi(kabar), () => kabariPICBrand(kabar, ruangan)]) {
    try { await kirim(); } catch { }
  }
}

export async function selesaikanRequestBaru(kabar: KabarRequest, tujuan: TujuanLampiran, berkas: BerkasRequest): Promise<string[]> {
  kabariDalamAplikasi(kabar);
  const gagal = await lampirkanSemua(tujuan, berkas);
  await kabariLewatPesan(kabar, berkas.ruangan);
  return gagal;
}

export function pesanLampiranGagal(gagal: string[]): string {
  const nama = gagal.slice(0, MAKS_NAMA_DITAMPILKAN).join(', ');
  const sisa = gagal.length - MAKS_NAMA_DITAMPILKAN;
  return `Request sudah terkirim, tetapi ${gagal.length} berkas gagal disimpan: ${nama}${sisa > 0 ? ` dan ${sisa} lainnya` : ''}. Unggah ulang melalui detail request.`;
}
