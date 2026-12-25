import { LABEL_PENDEK, MENU_TETAP, PINTASAN_REQUEST, PRIORITAS_MENU, TOMBOL_TERLIHAT, bagiNav, jumlahLencana, sisipTengah, urutNav } from '../app/(portal)/dashboard/_components/mobile/nav-bawah';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, catatan = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}${catatan ? ' - ' + catatan : ''}`); }
}
const k = (xs: { key: string }[]) => xs.map(x => x.key).join(',');

const sidebar = ['kpi-team', 'learning-center', 'summary-project', 'reminder-schedule', 'request-design-project',
  'ticket-troubleshooting', 'project-progress', 'tools-team', 'picket-showroom', 'daily-report'].map(key => ({ key }));

const u = urutNav(sidebar);
cek('semua menu tetap ada (tidak ada yang hilang)', u.length === sidebar.length && new Set(u.map(x => x.key)).size === sidebar.length);
cek('menu harian di depan: Schedule, Ticketing, Progress', k(u.slice(0, 3)) === 'reminder-schedule,ticket-troubleshooting,project-progress', k(u));
cek('Beranda + 2 menu tetap + Pintasan + Menu = 5 tombol', TOMBOL_TERLIHAT === 1 + MENU_TETAP + 2);
cek('Pintasan di tengah: Beranda, Schedule, +, Ticketing, Menu', sisipTengah(['b', 's', 't', 'm'], '+').join('') === 'bs+tm');
cek('Pintasan tetap di tengah bila menu tetap kurang', sisipTengah(['b', 'm'], '+').join('') === 'b+m');
cek('Pintasan Request: Schedule, Ticket, Request Design', PINTASAN_REQUEST.map(p => p.label).join(',') === 'Schedule,Ticket,Request Design');
cek('Pintasan membuka form baru (?buat=1)', PINTASAN_REQUEST.every(p => p.url.endsWith('?buat=1')));
cek('Pintasan hanya untuk menu yang dikenal', PINTASAN_REQUEST.every(p => PRIORITAS_MENU.includes(p.key)));
const b = bagiNav(sidebar);
cek('tombol tetap: Schedule & Ticketing', k(b.tetap) === 'reminder-schedule,ticket-troubleshooting', k(b.tetap));
cek('lembar Semua menu memuat semua menu', b.semua.length === sidebar.length);
cek('akun 1 menu: hanya 1 tombol tetap', bagiNav([{ key: 'tech-note' }]).tetap.length === 1);
cek('akun tanpa menu: tidak ada tombol tetap', bagiNav([]).tetap.length === 0);
cek('lencana dijumlah, nilai 0/negatif diabaikan', jumlahLencana([{ badge: 3 }, { badge: 0 }, {}, { badge: -2 }, { badge: 4 }]) === 7);
cek('urutan mengikuti prioritas', k(u) === PRIORITAS_MENU.filter(p => sidebar.some(s => s.key === p)).join(','), k(u));

const terbatas = urutNav([{ key: 'tech-note' }, { key: 'request-design-project' }, { key: 'form-bast' }]);
cek('akun terbatas: menu yang ada maju ke depan', k(terbatas) === 'request-design-project,form-bast,tech-note', k(terbatas));
const asing = urutNav([{ key: 'menu-baru' }, { key: 'daily-report' }, { key: 'menu-lain' }]);
cek('menu baru (tak dikenal) di belakang, urutan asli', k(asing) === 'daily-report,menu-baru,menu-lain', k(asing));
cek('urutNav tidak mengubah array asli', k(sidebar).startsWith('kpi-team'));
cek('setiap menu prioritas punya label pendek', PRIORITAS_MENU.every(p => !!LABEL_PENDEK[p]));
cek('label pendek muat 1/5 layar (<= 13 huruf)', Object.values(LABEL_PENDEK).every(l => l.length <= 13), Object.values(LABEL_PENDEK).filter(l => l.length > 13).join(', '));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
