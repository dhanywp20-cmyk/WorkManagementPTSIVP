import { readFileSync } from 'node:fs';
import { agendaJadwal, agendaTiket, kelompokkanAgenda, type BarisTiketSaya } from '../app/(portal)/dashboard/_components/workcenter/susun-agenda';
import { kumpulkan, type ActionItem } from '../app/(portal)/dashboard/_components/workcenter/tipe-agenda';
import { AKSI_AUDIT, MODUL_AUDIT, gabungAudit, kataAudit, modulAudit } from '../app/analytics-dashboard/_components/daftar-audit';
import type { AuditRow } from '../app/analytics-dashboard/_components/tipe';
import { ringkasanSaya } from '../lib/kpi/ringkasan-saya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const W = 'app/(portal)/dashboard/_components/workcenter/';

const jalankan = async () => {
  const hari = '2026-12-23', batas = '2026-12-28';

  console.log('\nAgenda: jadwal');
  const j = (id: string, due: string | null, batch: string | null = null) => ({ id, project_name: `Jadwal ${id}`, due_date: due, batch_id: batch });
  const jadwal = agendaJadwal([
    j('lewat', '2026-12-20'), j('ini', hari), j('dekat', '2026-12-26'), j('jauh', '2027-01-10'), j('kosong', null),
    j('b1', '2026-12-22', 'B'), j('b2', '2026-12-24', 'B'), j('b3', '2026-12-25', 'B'),
    j('c1', '2026-12-18', 'C'), j('c2', '2026-12-19', 'C'),
  ], hari, batas);
  const ambil = (id: string) => jadwal.find(i => i.id === `rem-${id}`);
  cek('jadwal beberapa hari tampil sekali', jadwal.length === 5);
  cek('jadwal yang masih berjalan tidak dianggap terlambat', ambil('b1')?.urgency === 'upcoming' && ambil('b1')?.date === '2026-12-24' && /sampai 25 Des/.test(ambil('b1')?.subtitle ?? ''));
  cek('seluruh hari sudah lewat = terlambat dihitung dari hari terakhir', ambil('c1')?.urgency === 'urgent' && ambil('c1')?.subtitle === 'Jadwal terlambat 4 hari');
  cek('jadwal di luar 5 hari & tanpa tanggal tidak ikut', !ambil('jauh') && !ambil('kosong'));
  cek('item membuka jadwalnya langsung', ambil('b1')?.url === '/reminder-schedule?open=b2');

  console.log('\nAgenda: tiket');
  const kini = Date.parse('2026-12-23T03:00:00Z');
  const t = (id: string, dibuat: string, o: Partial<BarisTiketSaya> = {}): BarisTiketSaya => ({ id, project_name: 'Proyek', issue_case: `Kasus ${id}`, status: 'Pending', date: null, created_at: dibuat, overdue_settings: [], ...o });
  const tiket = agendaTiket([
    t('telat', '2026-12-18T03:00:00'), t('aman', '2026-12-22T15:00:00'), t('batal', '2026-12-01T00:00:00', { status: 'Cancelled' }),
    t('longgar', '2026-12-18T03:00:00', { overdue_settings: { ticket_id: 'longgar', due_date: '2026-12-30T00:00:00Z', due_hours: null } }),
  ], hari, kini);
  cek('terlambat dihitung dari tenggat 48 jam atau tenggat khusus', tiket.find(i => i.id === 'tix-telat')?.urgency === 'urgent' && tiket.find(i => i.id === 'tix-longgar')?.urgency === 'pending');
  cek('lama keterlambatan disebutkan', tiket.find(i => i.id === 'tix-telat')?.subtitle === 'Tiket terlambat 3 hari');
  cek('tiket batal tidak ditagih', !tiket.some(i => i.id === 'tix-batal'));

  console.log('\nAgenda: pengelompokan');
  const banyak = Array.from({ length: 12 }, (_, i): ActionItem => ({ id: `x${i}`, urgency: 'urgent', icon: '', title: '', subtitle: '', menuKey: 'm', isToday: false, date: hari }));
  const k = kelompokkanAgenda([...banyak, ...jadwal]);
  cek('jumlah tidak dipotong menjadi 8', k.aksi.length === 14);
  cek('kegiatan hari ini masuk tab Hari ini, tidak dobel di Aksi', k.hariIni.map(i => i.id).join() === 'rem-ini' && !k.aksi.some(i => i.id === 'rem-ini'));
  cek('setiap item berada tepat di satu tab', k.aksi.length + k.hariIni.length + k.nanti.length === 17);
  const sebagian = await kumpulkan([['Tiket', Promise.reject(new Error('putus'))], ['Jadwal', Promise.resolve(jadwal)]]);
  cek('satu sumber gagal: sisanya tetap tampil dan yang gagal disebutkan', sebagian.item.length === 5 && sebagian.gagal.join() === 'Tiket' && !sebagian.semuaGagal);
  cek('semua sumber gagal dibedakan dari tidak ada tugas', (await kumpulkan([['Tiket', Promise.reject(new Error('putus'))]])).semuaGagal);

  console.log('\nAgenda: aturan pemuatan');
  const tim = baca(`${W}tugas-tim.ts`), lintas = baca(`${W}tugas-lintas-menu.ts`);
  cek('Daily Report hanya ditagih ke Team PTS pada hari kerja', /!wajibLapor\(user\) \|\| akhirPekan\(hari\) \|\| \(await libur\)\.has\(hari\)/.test(tim));
  cek('piket pada hari libur tidak ditagih', /tanggalLibur\.has\(tgl\)/.test(lintas) && /if \(setLibur\.has\(hariIni\)\) return;/.test(baca('app/api/cron/digest/_briefing/daily-report.ts')));
  const menu = baca('app/(portal)/_kerangka/DaftarMenu.tsx');
  const kunciMenu = [...`${tim}${lintas}${baca(`${W}susun-agenda.ts`)}${baca(`${W}tugas-checklist.ts`)}${baca(`${W}tugas-sales.ts`)}`.matchAll(/(?:menuKey: |MENU_DESAIN = )'([a-z-]+)'/g)].map(m => m[1]);
  cek('setiap item agenda memakai menu yang benar-benar ada', kunciMenu.length >= 8 && kunciMenu.every(x => menu.includes(`key: '${x}'`)));
  cek('kegagalan tidak ditelan menjadi daftar kosong', !/catch \{\s*return \[\];/.test(lintas + tim));

  console.log('\nRingkasan saya');
  const deret = {
    tiket: [
      { t: '2026-12-10', s: 'Solved', h: 'Citra Lestari', beres: '2026-12-11', jam: 20, tepat: true }, { t: '2026-12-19', s: 'Pending', h: 'citra lestari ', id: 'T1', proyek: 'Ruang A', telat: 2 },
      { t: '2026-12-19', s: 'Pending', h: 'Orang Lain', id: 'T2', telat: 9 },
    ],
    jadwal: [
      { t: '2026-12-24', s: 'pending', h: 'citra', id: 'J1', proyek: 'Instalasi', b: 'B' }, { t: '2026-12-25', s: 'pending', h: 'citra', id: 'J2', proyek: 'Instalasi', b: 'B' },
      { t: '2026-12-29', s: 'pending', h: 'citra', id: 'J3' }, { t: '2027-01-20', s: 'pending', h: 'citra', id: 'J4' }, { t: '2026-12-24', s: 'pending', h: 'dodi', id: 'J5' },
    ],
  };
  const r = ringkasanSaya(deret, { username: 'citra', nama: 'Citra Lestari' }, '2026-11-24', hari, hari);
  cek('hanya pekerjaan milik sendiri', r.tiketTerbuka === 1 && r.terlambat.total === 1 && r.terlambat.daftar[0].id === 'T1');
  cek('tiket selesai pada periode beserta nilai tengahnya', r.tiketSelesai === 1 && r.medianJam === 20);
  cek('jadwal 7 hari ke depan per jadwal, yang terdekat disebutkan', r.jadwalPekan === 2 && r.berikut?.id === 'J1');
  const nihil = ringkasanSaya(undefined, { username: 'x', nama: 'X' }, '2026-11-24', hari, hari);
  cek('tanpa data tetap aman', nihil.tiketTerbuka === 0 && nihil.medianJam === null && nihil.berikut === null);

  console.log('\nAudit log');
  const a = (id: string, waktu: string): AuditRow => ({ id, user_name: 'Andi', action: 'update', module: 'ticket', target_name: null, old_value: null, new_value: null, notes: null, created_at: waktu, source: 'audit_trail' });
  const rapat = [a('1', '2026-12-23T05:00:00Z'), a('2', '2026-12-22T05:00:00Z'), a('3', '2026-12-21T05:00:00Z')];
  const jarang = [a('4', '2026-12-22T09:00:00Z'), a('5', '2026-06-01T00:00:00Z')];
  const g = gabungAudit([rapat, jarang], 3);
  cek('sumber yang terpotong tidak menimbulkan celah waktu', g.adaLagi && g.baris.map(x => x.id).join() === '1,4,2,3');
  cek('sumber yang utuh tampil seluruhnya', !gabungAudit([rapat, jarang], 300).adaLagi && gabungAudit([rapat, jarang], 300).baris.length === 5);
  cek('nama modul lama & baru dianggap satu modul', modulAudit('reminder') === modulAudit('reminder-schedule') && modulAudit('incentive') === modulAudit('incentive-pts') && modulAudit('piket') === modulAudit('picket-showroom'));
  const semuaNilai = MODUL_AUDIT.flatMap(m => m.nilai);
  cek('tidak ada modul yang terdaftar dua kali', new Set(semuaNilai).size === semuaNilai.length && new Set(AKSI_AUDIT.map(x => x.nilai)).size === AKSI_AUDIT.length);
  cek('kata pencarian tidak dapat menyisipkan saringan lain', kataAudit('a",role.eq.admin,(x)%') === 'a role.eq.admin x' && !/["(),%*\\]/.test(kataAudit('"\\*(),%;')));
  const log = baca('app/analytics-dashboard/_components/useAuditLog.ts');
  cek('saringan dijalankan di server, bukan pada 300 baris terakhir saja', /q\.in\('module', modul\.nilai\)/.test(log) && /if \(error\) throw error;/.test(log));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
};
void jalankan();
