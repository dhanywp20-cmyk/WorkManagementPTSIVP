import { kelompokkanKolom, sisaHari, teksSisa, teksUmur, umurMs } from '../lib/tampilan/papan';
import { cariBentrok, menitDari, orangJadwal, selBulan, urutJam } from '../lib/jadwal/kalender';
import { buatIcs, buatIcsBanyak } from '../lib/jadwal/ics';
import { KOLOM_TICKET } from '../app/(portal)/ticketing/_components/daftar/kolom-papan';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

console.log('\nPapan (Kanban) & kalender jadwal');
const kini = Date.parse('2026-12-10T10:00:00+07:00');
cek('umur: menit, jam, hari, minggu, bulan', teksUmur(umurMs('2026-12-10T09:30:00+07:00', kini)) === '30 mnt' && teksUmur(umurMs('2026-12-10T05:00:00+07:00', kini)) === '5 jam'
  && teksUmur(umurMs('2026-12-07T10:00:00+07:00', kini)) === '3 hari' && teksUmur(umurMs('2026-11-12T10:00:00+07:00', kini)) === '4 mgg'
  && teksUmur(umurMs('2026-08-01T10:00:00+07:00', kini)) === '4 bln');
cek('umur tanpa tanggal / tanggal rusak', teksUmur(umurMs(null, kini)) === '-' && teksUmur(umurMs('bukan tanggal', kini)) === '-');
const hari = new Date(2026, 11, 10, 15, 0);
cek('sisa hari pakai tanggal lokal', sisaHari('2026-12-10', hari) === 0 && sisaHari('2026-12-11', hari) === 1 && sisaHari('2026-12-07', hari) === -3 && sisaHari(undefined, hari) === null);
cek('teks tenggat', teksSisa(0) === 'hari ini' && teksSisa(1) === 'besok' && teksSisa(5) === '5 hari lagi' && teksSisa(-2) === 'telat 2 hari' && teksSisa(null) === 'tanpa tenggat');
const kol = kelompokkanKolom([{ s: 'Pending' }, { s: 'Call' }, { s: 'Pending Action' }, { s: 'Aneh' }], x => x.s,
  [{ k: 'Pending', judul: 'Pending', warna: '#000', cocok: ['Pending', 'Pending Action'] }, { k: 'Call', judul: 'Call', warna: '#111' }]);
cek('kelompok kolom + status serupa digabung', kol[0].isi.length === 2 && kol[1].isi.length === 1);
cek('status tak dikenal tidak hilang (kolom Lainnya)', kol.length === 3 && kol[2].judul === 'Lainnya' && kol[2].isi[0].s === 'Aneh');
cek('tanpa sisa tidak ada kolom Lainnya', kelompokkanKolom([{ s: 'Call' }], x => x.s, [{ k: 'Call', judul: 'Call', warna: '#1' }]).length === 1);

const des = selBulan(2026, 11);
cek('kalender Desember 2026 mulai Senin 30 Nov, kelipatan 7', des[0].ds === '2026-11-30' && !des[0].bulanIni && des[1].ds === '2026-12-01' && des.length % 7 === 0
  && des.filter(s => s.bulanIni).length === 31);
cek('Februari 2026 (mulai Minggu) tetap lengkap', selBulan(2026, 1).filter(s => s.bulanIni).length === 28 && selBulan(2026, 1)[6].ds === '2026-02-01');
cek('jam ke menit', menitDari('09:30') === 570 && menitDari('9.05') === 545 && menitDari('') === null && menitDari(null) === null);
cek('orang jadwal: handler & installer, dipisah koma / dan, tanpa ganda',
  orangJadwal({ id: 'a', due_date: '', status: 'pending', assign_name: 'Budi, Andi dan Sari', installer_name: 'budi' }).join('|') === 'Budi|Andi|Sari');
const jd = [
  { id: '1', due_date: '2026-12-11', due_time: '09:00', status: 'pending', assign_name: 'Budi' },
  { id: '2', due_date: '2026-12-11', due_time: '10:00', status: 'pending', assign_name: 'Budi, Andi' },
  { id: '3', due_date: '2026-12-11', due_time: '13:00', status: 'pending', assign_name: 'Budi' },
  { id: '4', due_date: '2026-12-11', due_time: '09:30', status: 'done', assign_name: 'Budi' },
  { id: '5', due_date: '2026-12-12', due_time: '09:00', status: 'pending', assign_name: 'Budi' },
  { id: '6', due_date: '2026-12-11', due_time: '', status: 'pending', assign_name: 'Budi' },
];
const b = cariBentrok(jd);
cek('bentrok: orang sama, hari sama, jam < 90 menit', b.has('1') && b.has('2') && b.get('1')![0].lawan.join() === '2');
cek('bukan bentrok: jam jauh, sudah selesai, hari lain, tanpa jam', !b.has('3') && !b.has('4') && !b.has('5') && !b.has('6'));
cek('urut jam: tanpa jam di akhir', [...jd].sort(urutJam).map(x => x.id).join('').startsWith('15') && [...jd].sort(urutJam).at(-1)!.id === '6');

const t = new Date(Date.UTC(2026, 11, 10, 3, 0, 0));
const a1 = { uid: 'x1', judul: 'Demo - A', tanggal: '2026-12-11', jam: '09:00' }, a2 = { uid: 'x2', judul: 'Survey - B', tanggal: '2026-12-12' };
const banyak = buatIcsBanyak([a1, a2], t);
cek('ics banyak: satu VCALENDAR, dua VEVENT', banyak.split('BEGIN:VCALENDAR').length === 2 && banyak.split('BEGIN:VEVENT').length === 3 && banyak.endsWith('END:VCALENDAR\r\n'));
cek('ics tunggal tetap sama dengan versi banyak berisi satu', buatIcs(a1, t) === buatIcsBanyak([a1], t));

const kolTicket = kelompokkanKolom(['Overdue', 'Pending Action', 'Cancelled', 'Solved'].map(s => ({ s })), x => x.s, KOLOM_TICKET);
cek('ticket: status Overdue punya kolom sendiri, tanpa kolom Lainnya', !kolTicket.some(k => k.k === 'lain') && kolTicket.find(k => k.k === 'Overdue')?.isi.length === 1);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
