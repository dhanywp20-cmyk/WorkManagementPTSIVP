import { keadaanJadwal } from '@/lib/checklist/inti';
import { requestBerjalan, type RequestBerjalan } from '@/lib/sales/berjalan';
import { belumDinilai, NAMA_SUMBER, type DataSales, type JadwalSales, type ProyekSales, type ReviewSales, type SumberSales } from '@/lib/sales/data';
import { grupJadwal } from '@/lib/sales/ringkasan';
import { msStempel } from '@/lib/tiket/tenggat';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { ambilDataSales } from '../sales/data-sales';
import type { User } from '../shared';
import { tambahHari } from './susun-agenda';
import { kumpulkan, type ActionItem, type HasilTugas } from './tipe-agenda';
import { tugasReviewInternal } from './tugas-lintas-menu';

const HARI_DITOLAK = 14;
const REVIEW_SATUAN = 3;

const MENU: Record<RequestBerjalan['jenis'], { menuKey: string; icon: string; nama: string }> = {
  jadwal: { menuKey: 'reminder-schedule', icon: '🗓️', nama: 'Jadwal' },
  tiket: { menuKey: 'ticket-troubleshooting', icon: '🎫', nama: 'Tiket' },
  desain: { menuKey: 'request-design-project', icon: '🏗️', nama: 'Request design' },
};

const tanggalDari = (stempel: string | null | undefined) => {
  const ms = stempel ? msStempel(stempel) : NaN;
  return Number.isFinite(ms) ? tanggalLokal(new Date(ms)) : null;
};

export function agendaJadwalSales(jadwal: JadwalSales[], hari: string, batas: string): ActionItem[] {
  return requestBerjalan({ jadwal, tiket: [], desain: [] }, hari).flatMap((r): ActionItem[] => {
    if (r.terlambat || !r.tanggal || r.tanggal > batas) return [];
    const isToday = r.tanggal === hari;
    return [{
      id: r.kunci, urgency: isToday ? 'pending' : 'upcoming', icon: MENU.jadwal.icon, title: r.proyek, subtitle: `${r.rincian} · ${r.petugas ?? r.status}`,
      menuKey: MENU.jadwal.menuKey, url: r.url, isToday, date: r.tanggal,
    }];
  });
}

export function agendaDitolak(data: Pick<DataSales, 'jadwal' | 'tiket' | 'desain'>, hari: string): ActionItem[] {
  const sejak = tambahHari(hari, -HARI_DITOLAK);
  const buat = (jenis: RequestBerjalan['jenis'], r: { id: string; project_name: string | null; rejection_reason?: string | null }, stempel: string | null | undefined, url: string): ActionItem[] => {
    const tanggal = tanggalDari(stempel);
    if (!tanggal || tanggal < sejak) return [];
    const { menuKey, icon, nama } = MENU[jenis];
    return [{ id: `tolak-${jenis}-${r.id}`, urgency: 'urgent', icon, title: r.project_name || nama, subtitle: `${nama} ditolak${r.rejection_reason ? `: ${r.rejection_reason}` : ''}`, menuKey, url, isToday: false, date: tanggal }];
  };
  return [
    ...grupJadwal(data.jadwal).filter(g => g.keadaan === 'batal' && g.baris[0].rejection_reason)
      .flatMap(g => buat('jadwal', g.baris[0], g.baris[0].updated_at ?? g.baris[0].created_at, `/reminder-schedule?open=${g.baris[0].id}`)),
    ...data.tiket.filter(t => t.status === 'Rejected').flatMap(t => buat('tiket', t, t.updated_at ?? t.created_at, `/ticketing?open=${t.id}`)),
    ...data.desain.filter(d => d.status === 'rejected').flatMap(d => buat('desain', d, d.created_at, `/form-require-project?open=${d.id}`)),
  ];
}

export function agendaReview(review: ReviewSales[]): ActionItem[] {
  const belum = review.filter(belumDinilai);
  const dasar = { urgency: 'pending' as const, icon: '⭐', menuKey: 'form-bast', isToday: false };
  if (belum.length > REVIEW_SATUAN) {
    return [{ ...dasar, id: 'review-semua', title: `${belum.length} pekerjaan menunggu penilaian Anda`, subtitle: 'Form Review Demo & BAST', date: null }];
  }
  return belum.map(r => ({
    ...dasar, id: `review-${r.id}`, title: r.project_name || 'Form Review', subtitle: `${r.review_category || 'Review'} menunggu penilaian Anda`,
    url: `/form-review?open=${r.id}`, date: tanggalDari(r.created_at),
  }));
}

export function agendaProyek(proyek: ProyekSales[], hari: string): ActionItem[] {
  return proyek.filter(p => p.status !== 'done').flatMap((p): ActionItem[] => {
    const j = keadaanJadwal(p.target_date, false, hari);
    if (j.keadaan !== 'terlambat' && j.keadaan !== 'dekat') return [];
    return [{
      id: `proj-${p.id}`, urgency: 'pending', icon: '📊', title: p.nama, subtitle: `Proyek · ${j.label.toLowerCase()}`,
      menuKey: 'project-progress', isToday: p.target_date?.slice(0, 10) === hari, date: p.target_date,
    }];
  });
}

export function muatTugasSales(user: User, hari: string): Promise<HasilTugas> {
  const data = ambilDataSales(user);
  const kosong = { jadwal: [], tiket: [], desain: [] };
  const dari = (sumber: SumberSales, susun: (d: DataSales) => ActionItem[]): [string, Promise<ActionItem[]>] => [NAMA_SUMBER[sumber], data.then(d => {
    if (d.gagal.includes(sumber)) throw new Error(`${NAMA_SUMBER[sumber]} belum termuat`);
    return susun(d);
  })];
  const ditolak = (sumber: 'jadwal' | 'tiket' | 'desain') => dari(sumber, d => [
    ...agendaDitolak({ ...kosong, [sumber]: d[sumber] }, hari),
    ...(sumber === 'jadwal' ? agendaJadwalSales(d.jadwal, hari, tambahHari(hari, 5)) : []),
  ]);
  return kumpulkan([
    ['Review internal', tugasReviewInternal(user.id)],
    ditolak('jadwal'), ditolak('tiket'), ditolak('desain'),
    dari('review', d => agendaReview(d.review)),
    dari('proyek', d => agendaProyek(d.proyek, hari)),
  ]);
}
