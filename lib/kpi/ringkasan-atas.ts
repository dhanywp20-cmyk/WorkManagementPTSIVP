import type { JadwalDekat } from './dasbor';
import type { RingkasTerlambat } from './terlambat';

export interface JudulHari { atas: string; bawah: string; keterangan: string }

export function judulHari(o: {
  memuat: boolean; adaJadwal: boolean; jadwal: JadwalDekat | null | undefined; telat: RingkasTerlambat;
  anggota: number; bertugas: number; adaKartuTelat?: boolean;
}): JudulHari {
  if (o.memuat) return { atas: 'Memuat ringkasan hari ini', bawah: '', keterangan: '' };
  const paling = o.telat.daftar[0];
  const keterangan = o.adaKartuTelat ? '' : !o.telat.total ? 'Semua pekerjaan masih dalam tenggat.'
    : `${o.telat.total} pekerjaan lewat tenggat. Terlama ${paling.proyek}, ${paling.hari < 1 ? 'mulai hari ini' : `${paling.hari} hari`}.`;
  if (!o.adaJadwal) {
    return { atas: o.telat.total ? `${o.telat.total} pekerjaan lewat tenggat` : 'Semua pekerjaan', bawah: o.telat.total ? `dari ${o.telat.aktif} yang aktif` : 'masih dalam tenggat', keterangan: '' };
  }
  if (!o.jadwal) return { atas: 'Belum ada jadwal', bawah: 'untuk hari ini dan seterusnya', keterangan };
  if (!o.jadwal.hariIni) return { atas: 'Tidak ada jadwal hari ini,', bawah: `berikutnya ${o.jadwal.label}`, keterangan };
  return { atas: `${o.jadwal.total} jadwal hari ini${o.anggota ? ',' : ''}`, bawah: o.anggota ? `${o.bertugas} dari ${o.anggota} anggota bertugas` : '', keterangan };
}

export interface ButirAngka { kunci: 'tiket' | 'desain' | 'jadwal' | 'review' | 'lapor'; label: string; nilai: number; ket: string; perhatian: boolean; menu: string }

export interface BahanAngka {
  tiket: { terbuka: number; telat: number } | null;
  desain: { berjalan: number; menunggu: number } | null;
  jadwal: { total: number; tanpaPic: number; selesai: number } | null;
  review: { belum: number; total: number } | null;
  lapor: { sudah: number; total: number; pekan: boolean } | null;
}

export function susunButir(b: BahanAngka): ButirAngka[] {
  const hasil: ButirAngka[] = [];
  if (b.tiket) hasil.push({
    kunci: 'tiket', label: 'Ticket terbuka', nilai: b.tiket.terbuka, menu: 'ticket-troubleshooting', perhatian: b.tiket.telat > 0,
    ket: b.tiket.telat ? `${b.tiket.telat} lewat tenggat` : 'semua dalam tenggat',
  });
  if (b.desain) hasil.push({
    kunci: 'desain', label: 'Request Design berjalan', nilai: b.desain.berjalan, menu: 'request-design-project', perhatian: b.desain.menunggu > 0,
    ket: b.desain.menunggu ? `${b.desain.menunggu} menunggu approval` : 'semua sudah disetujui',
  });
  if (b.jadwal) hasil.push({
    kunci: 'jadwal', label: 'Jadwal minggu ini', nilai: b.jadwal.total, menu: 'reminder-schedule', perhatian: b.jadwal.tanpaPic > 0,
    ket: b.jadwal.tanpaPic ? `${b.jadwal.tanpaPic} belum di-assign` : `${b.jadwal.selesai} sudah selesai`,
  });
  if (b.review) hasil.push({
    kunci: 'review', label: 'Review belum dinilai', nilai: b.review.belum, menu: 'form-bast', perhatian: false, ket: `dari ${b.review.total} review`,
  });
  if (b.lapor) hasil.push({
    kunci: 'lapor', label: b.lapor.pekan ? 'Daily Report minggu ini' : 'Daily Report hari ini', nilai: b.lapor.sudah, menu: 'daily-report',
    perhatian: false, ket: b.lapor.pekan ? `dari ${b.lapor.total} laporan` : `dari ${b.lapor.total} anggota`,
  });
  return hasil;
}
