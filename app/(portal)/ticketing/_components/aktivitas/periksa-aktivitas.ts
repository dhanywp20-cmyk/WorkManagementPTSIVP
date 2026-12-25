import { SERVICES_STATUSES, type Ticket } from '../shared';
import { updateSah, wajibCatatan } from '@/lib/tiket/alur-status';
import type { IsianAktivitas } from '../tiket-baru/form-awal-tiket';

const STATUS_PTS = ["Waiting Approval", "Pending", "Call", "Onsite", "In Progress", "Pending Action", "Solved"];
const TIPE_FOTO = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAKS_FOTO_MB = 5;
const MAKS_PDF_MB = 10;

const CATATAN_SERVICES: Record<string, string> = {
  Warranty: "Unit masih dalam masa garansi.",
  "Out Of Warranty": "Unit sudah di luar masa garansi.",
  "Waiting PO from Sales": "Menunggu Purchase Order dari Sales.",
  "Submit RMA": "RMA telah disubmit ke vendor.",
  "Waiting sparepart": "Menunggu kedatangan sparepart.",
};

export const statusServicesRingkas = (status: string) => status in CATATAN_SERVICES;

export function galatIsian(ticket: Ticket, isian: IsianAktivitas, timServices: boolean): string | null {
  if (!isian.new_status) return "Pilih status terlebih dahulu.";
  const catatanSaja = !timServices && isian.new_status === ticket.status;
  const catatanOpsional = timServices ? statusServicesRingkas(isian.new_status) : !wajibCatatan(ticket.status, isian.new_status);
  if (!catatanOpsional && !isian.notes.trim()) return catatanSaja ? "Isi catatannya terlebih dahulu." : "Catatan wajib diisi.";
  if (timServices) {
    return (SERVICES_STATUSES as readonly string[]).includes(isian.new_status) ? null : "Status tidak valid untuk Team Services.";
  }
  if (!updateSah(ticket.status, isian.new_status)) return `Status tidak bisa diubah dari ${ticket.status} ke ${isian.new_status}.`;
  return catatanSaja || STATUS_PTS.includes(isian.new_status) ? null : "Status tidak valid.";
}

export function galatLampiran({ file, photo }: IsianAktivitas): string | null {
  if (file && file.type !== 'application/pdf') return "File laporan hanya boleh format PDF.";
  if (file && file.size > MAKS_PDF_MB * 1024 * 1024) return `Ukuran PDF maksimal ${MAKS_PDF_MB}MB.`;
  if (photo && !TIPE_FOTO.includes(photo.type)) return "Foto bukti hanya boleh format JPG, PNG, atau WebP.";
  if (photo && photo.size > MAKS_FOTO_MB * 1024 * 1024) return `Ukuran foto maksimal ${MAKS_FOTO_MB}MB.`;
  return null;
}

export function catatanOtomatis(isian: IsianAktivitas, timServices: boolean, catatanSaja: boolean): string | null {
  const status = isian.new_status;
  if (timServices && statusServicesRingkas(status)) return CATATAN_SERVICES[status];
  if (catatanSaja) return null;
  if (status === "Call") return "Sedang melakukan Call ke customer.";
  if (status !== "Onsite") return null;
  return isian.onsite_use_schedule && isian.onsite_schedule_date
    ? `Dijadwalkan Onsite pada ${isian.onsite_schedule_date} pukul ${isian.onsite_schedule_hour}:${isian.onsite_schedule_minute} WIB.`
    : "Tim sedang Onsite ke lokasi customer.";
}
