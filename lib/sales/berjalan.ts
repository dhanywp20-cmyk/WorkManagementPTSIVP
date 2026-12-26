import { tenggatTiket, tiketTerbuka } from '../tiket/tenggat';
import { tanggalLokal } from '../umum/tanggal-lokal';
import { setelanTenggat, type DataSales, type DesainSales, type JadwalSales, type TiketSales } from './data';
import { desainTerbuka, grupJadwal, jadwalLewat, tiketTelat, type GrupJadwal } from './ringkasan';

export type JenisRequest = 'jadwal' | 'desain' | 'tiket';

export const TAHAP_REQUEST = ['Diajukan', 'Ditugaskan', 'Dikerjakan', 'Selesai'] as const;

export interface RequestBerjalan {
  kunci: string;
  id: string;
  jenis: JenisRequest;
  proyek: string;
  rincian: string;
  tahap: 1 | 2 | 3;
  status: string;
  petugas: string | null;
  tanggal: string | null;
  waktu: string;
  terlambat: boolean;
  url: string;
}

const HARI_MS = 86_400_000;
const beda = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / HARI_MS);
const fmt = (t: string) => new Date(`${t}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const rapi = (s: string | null | undefined) => (s ?? '').trim();

function teksWaktu(tanggal: string | null, hari: string, terlambat: boolean): string {
  if (!tanggal) return 'Tanpa tenggat';
  const n = beda(hari, tanggal);
  if (terlambat) return n < 0 ? `Lewat ${-n} hari` : 'Lewat tenggat';
  return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : fmt(tanggal);
}

const REVIEW_INTERNAL = 'Menunggu review internal';
const PERSETUJUAN = 'Menunggu persetujuan';

function tahapJadwal(wakil: JadwalSales, g: GrupJadwal, hari: string): Pick<RequestBerjalan, 'tahap' | 'status'> {
  if (!rapi(wakil.assign_name)) {
    const status = wakil.routing_status === 'internal_review' ? REVIEW_INTERNAL : wakil.routing_status === 'admin_review' ? PERSETUJUAN : 'Menunggu petugas';
    return { tahap: 1, status };
  }
  if (jadwalLewat(g, hari)) return { tahap: 3, status: 'Belum ditandai selesai' };
  return g.mulai && g.mulai <= hari ? { tahap: 3, status: 'Sedang berlangsung' } : { tahap: 2, status: 'Terjadwal' };
}

function dariJadwal(g: GrupJadwal, hari: string): RequestBerjalan {
  const aktif = g.baris.filter(r => r.status !== 'done' && r.status !== 'cancelled').sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));
  const wakil = aktif.find(r => (r.due_date ?? '') >= hari) ?? aktif[0];
  const terlambat = jadwalLewat(g, hari);
  const tanggal = terlambat ? g.akhir : wakil.due_date?.slice(0, 10) ?? null;
  const petugas = Array.from(new Set(aktif.map(r => rapi(r.assign_name)).filter(Boolean))).join(', ');
  return {
    kunci: `jadwal-${wakil.id}`, id: wakil.id, jenis: 'jadwal', proyek: rapi(wakil.project_name) || 'Tanpa nama proyek', rincian: rapi(wakil.category) || 'Jadwal',
    ...tahapJadwal(wakil, g, hari), petugas: petugas || null, tanggal, waktu: teksWaktu(tanggal, hari, terlambat), terlambat, url: `/reminder-schedule?open=${wakil.id}`,
  };
}

const STATUS_TIKET: Record<string, string> = {
  Call: 'Ditangani jarak jauh', Onsite: 'Ditangani di lokasi', 'In Progress': 'Sedang dikerjakan', 'Pending Action': 'Tertahan kendala', Overdue: 'Sedang dikerjakan',
};

function dariTiket(t: TiketSales, hari: string, kini: number): RequestBerjalan {
  const petugas = rapi(t.assign_name) || null;
  const jalan = STATUS_TIKET[t.status ?? ''];
  const tahap = jalan ? 3 : petugas && t.status !== 'Waiting Approval' ? 2 : 1;
  const tenggat = tenggatTiket(t, setelanTenggat(t));
  const tanggal = tenggat ? tanggalLokal(tenggat) : null;
  const terlambat = tiketTelat(t, kini);
  return {
    kunci: `tiket-${t.id}`, id: t.id, jenis: 'tiket', proyek: rapi(t.project_name) || 'Tanpa nama proyek', rincian: rapi(t.issue_case) || 'Tiket',
    tahap, status: jalan ?? (t.status === 'Waiting Approval' ? PERSETUJUAN : petugas ? 'Belum mulai dikerjakan' : 'Menunggu petugas'),
    petugas, tanggal, waktu: teksWaktu(tanggal, hari, terlambat), terlambat, url: `/ticketing?open=${t.id}`,
  };
}

function dariDesain(d: DesainSales, hari: string): RequestBerjalan {
  const tenggat = d.due_date ? new Date(d.due_date) : null;
  const tanggal = tenggat && !Number.isNaN(tenggat.getTime()) ? tanggalLokal(tenggat) : null;
  const terlambat = !!tanggal && tanggal < hari;
  const status = d.status === 'in_progress' ? 'Sedang dikerjakan' : d.status === 'approved' ? 'Belum mulai dikerjakan'
    : d.routing_status === 'internal_review' ? REVIEW_INTERNAL : PERSETUJUAN;
  return {
    kunci: `desain-${d.id}`, id: d.id, jenis: 'desain', proyek: rapi(d.project_name) || 'Tanpa nama proyek', rincian: 'Request design',
    tahap: d.status === 'in_progress' ? 3 : d.status === 'approved' ? 2 : 1, status, petugas: rapi(d.assign_name) || null,
    tanggal, waktu: teksWaktu(tanggal, hari, terlambat), terlambat, url: `/form-require-project?open=${d.id}`,
  };
}

export function requestBerjalan(data: Pick<DataSales, 'jadwal' | 'tiket' | 'desain'>, hari: string, kini = Date.now()): RequestBerjalan[] {
  return [
    ...grupJadwal(data.jadwal).filter(g => g.keadaan === 'aktif').map(g => dariJadwal(g, hari)),
    ...data.tiket.filter(t => tiketTerbuka(t.status)).map(t => dariTiket(t, hari, kini)),
    ...data.desain.filter(desainTerbuka).map(d => dariDesain(d, hari)),
  ].sort((a, b) => Number(b.terlambat) - Number(a.terlambat) || (a.tanggal ?? '9999').localeCompare(b.tanggal ?? '9999') || a.proyek.localeCompare(b.proyek));
}
