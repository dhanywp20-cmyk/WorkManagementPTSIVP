import { generateKeyPairSync } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { cocokDomain, fiturAvBoleh, hitungKedaluwarsa, jalurBoleh, menuBoleh, periksaIsianTerbit, uraiKunci } from '../lib/lisensi/inti';
import { FITUR_AV, FITUR_AV_BAWAAN, MODUL, modulAktif, modulJalur, rapikanEdisi } from '../lib/lisensi/edisi';
import { lupakanLisensi, pasangPembacaKunci, periksaKunci, statusLisensi, terbitkanKunci } from '../lib/lisensi/server';
import { periksaIsianSetup } from '../lib/lisensi/setup-server';
import { KUNCI_PUBLIK_LISENSI } from '../lib/lisensi/kunci-publik';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (p: string) => readFileSync(p, 'utf8');

(async () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const privat = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  const SEKARANG = Date.parse('2026-11-08T03:00:00Z');
  const terbit = (isi: Partial<Parameters<typeof terbitkanKunci>[0]>) =>
    terbitkanKunci({ pelanggan: 'PT Uji', edisi: 'enterprise', domain: [], kedaluwarsa: null, ...isi }, privat).kunci;
  const periksa = (kunci: string, host: string, waktu = SEKARANG) => periksaKunci(kunci, host, waktu, publicKey);

  console.log('\nTanda tangan');
  const ent = terbit({ domain: ['wm.contoh.com'] });
  cek('kunci asli sah di domainnya', periksa(ent, 'wm.contoh.com').sah && periksa(ent, 'wm.contoh.com').edisi === 'enterprise');
  const [awal, isi, tanda] = ent.split('.');
  const klaimUbah = Buffer.from(Buffer.from(isi.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8').replace('"enterprise"', '"enterprise","pemilik":true'))
    .toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  cek('isi kunci diubah (menambah pemilik) -> tanda tangan tidak sah', periksa(`${awal}.${klaimUbah}.${tanda}`, 'wm.contoh.com').alasan === 'tanda-tangan');
  const liteKunci = terbit({ edisi: 'lite' });
  const [a2, i2, t2] = liteKunci.split('.');
  const naikEdisi = Buffer.from(Buffer.from(i2.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8').replace('"lite"', '"enterprise"'))
    .toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  cek('edisi Lite diubah jadi Enterprise -> tanda tangan tidak sah', periksa(`${a2}.${naikEdisi}.${t2}`, 'x.com').alasan === 'tanda-tangan');
  const lain = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  cek('kunci dari kunci privat lain ditolak', periksa(terbitkanKunci({ pelanggan: 'Palsu', edisi: 'enterprise', domain: [], kedaluwarsa: null }, lain).kunci, 'a.com').alasan === 'tanda-tangan');
  cek('kunci terpotong -> format', periksa(ent.slice(0, 40), 'wm.contoh.com').alasan === 'format');
  cek('kunci kosong -> tidak-ada', periksa('', 'wm.contoh.com').alasan === 'tidak-ada');
  cek('kunci publik di kode valid (Ed25519 DER base64)', KUNCI_PUBLIK_LISENSI.length > 40 && !!uraiKunci(ent));

  console.log('\nDomain & masa berlaku');
  cek('domain lain ditolak', periksa(ent, 'wm.lain.com').alasan === 'domain');
  cek('port diabaikan saat mencocokkan domain', periksa(ent, 'wm.contoh.com:3000').sah);
  cek('wildcard pratinjau Vercel cocok satu segmen', cocokDomain('app-git-fitur-tim.vercel.app', 'app-*-tim.vercel.app') && !cocokDomain('jahat.com.app-x-tim.vercel.app', 'app-*-tim.vercel.app'));
  cek('tanpa domain = berlaku di semua alamat', periksa(terbit({}), 'apa.saja.id').sah);
  const habis = terbit({ kedaluwarsa: '2026-11-07' });
  cek('lewat tanggal berakhir -> kedaluwarsa', periksa(habis, 'x.com').alasan === 'kedaluwarsa');
  cek('masih berlaku sampai akhir hari tanggal berakhir (WIB)', periksa(habis, 'x.com', Date.parse('2026-11-07T16:00:00Z')).sah);
  const demo = periksa(terbit({ domain: ['wm.contoh.com'], kedaluwarsa: '2026-12-07', demo: true }), 'wm.contoh.com');
  cek('lisensi demo terbaca sebagai demo, lisensi biasa tidak', demo.sah && demo.demo && !periksa(ent, 'wm.contoh.com').demo);
  cek('isian demo tanpa tanggal berakhir ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: [], demo: true }, '2026-11-08').ok);
  cek('sisa hari dihitung', periksa(terbit({ kedaluwarsa: '2026-11-20' }), 'x.com').sisaHari === 13);
  cek('masa 1 tahun dari 8 Nov 2026 -> 7 Nov 2027', hitungKedaluwarsa('2026-11-08', { satuan: 'tahun', jumlah: 1 }) === '2027-11-07');
  cek('masa 3 tahun', hitungKedaluwarsa('2026-11-08', { satuan: 'tahun', jumlah: 3 }) === '2029-11-07');
  cek('masa 6 bulan', hitungKedaluwarsa('2026-11-08', { satuan: 'bulan', jumlah: 6 }) === '2027-05-07');
  cek('masa bulan dari tanggal 31 dipotong ke akhir bulan', hitungKedaluwarsa('2027-01-31', { satuan: 'bulan', jumlah: 1 }) === '2027-02-27');
  cek('masa 30 hari (demo)', hitungKedaluwarsa('2026-11-08', { satuan: 'hari', jumlah: 30 }) === '2026-12-07');
  cek('tanpa masa = seumur hidup', hitungKedaluwarsa('2026-11-08', null) === null);

  console.log('\nEdisi & menu');
  const lite = { sah: true, edisi: 'lite' as const, pemilik: false };
  const pro = { ...lite, edisi: 'professional' as const };
  const entS = { ...lite, edisi: 'enterprise' as const };
  cek('Lite: hanya Ticket, Schedule, Daily Report, Unit Movement', [...modulAktif('lite')].sort().join() === 'daily-report,reminder-schedule,ticket-troubleshooting,unit-movement');
  cek('Piket Showroom & Database PTS hanya untuk server pemilik (Enterprise pun tidak)', !menuBoleh('picket-showroom', { sah: true, edisi: 'enterprise', pemilik: false }) && !jalurBoleh('/picket-showroom', { sah: true, edisi: 'enterprise', pemilik: false })
    && menuBoleh('picket-showroom', { sah: true, edisi: 'enterprise', pemilik: true }) && !MODUL.some(m => m.kunci === 'picket-showroom'));
  cek('Lite: Request Design & Project Progress terkunci', !menuBoleh('request-design-project', lite) && !menuBoleh('project-progress', lite));
  cek('Professional: Request Design, BAST, KPI terbuka; AV Tools terkunci', menuBoleh('request-design-project', pro) && menuBoleh('form-bast', pro) && menuBoleh('kpi-team', pro) && !menuBoleh('tools-team', pro));
  cek('Enterprise: semua modul terbuka', MODUL.every(m => menuBoleh(m.kunci, entS)));
  const custom = { ...lite, modul: ['ticket-troubleshooting', 'tools-team'] };
  cek('menu custom: hanya menu yang dicentang yang terbuka', menuBoleh('tools-team', custom) && menuBoleh('ticket-troubleshooting', custom) && !menuBoleh('daily-report', custom) && !menuBoleh('learning-center', custom));
  cek('menu custom tetap tidak bisa membuka Piket/Database', !menuBoleh('picket-showroom', { ...lite, modul: ['picket-showroom'] }));
  cek('batas paket memotong menu lisensi', [...modulAktif('enterprise', null, ['ticket-troubleshooting', 'kpi-team'])].join() === 'ticket-troubleshooting,kpi-team');
  cek('kunci lama edisi "pro" dibaca sebagai Enterprise', rapikanEdisi('pro') === 'enterprise');
  cek('Database PTS hanya untuk lisensi pemilik', !menuBoleh('database-pts', entS) && menuBoleh('database-pts', { sah: true, edisi: 'enterprise', pemilik: true }));
  cek('lisensi tidak sah: semua menu tertutup', !menuBoleh('ticket-troubleshooting', { sah: false, edisi: 'enterprise', pemilik: true }));
  cek('jalur dikenali per modul (halaman & API)', modulJalur('/form-require-project')?.kunci === 'request-design-project' && modulJalur('/api/incentive/splits')?.kunci === 'incentive-pts'
    && modulJalur('/kelas/abc')?.kunci === 'learning-center' && !modulJalur('/tools-teamx') && !modulJalur('/dashboard'));
  cek('jalur yang lebih panjang menang (AI checklist = integrasi)', modulJalur('/api/project-progress/ai-checklist')?.kunci === 'integrasi');
  cek('Lite ditolak di /form-require-project, Professional boleh', !jalurBoleh('/form-require-project', lite) && jalurBoleh('/form-require-project', pro));
  cek('integrasi WA/Telegram/AI hanya Enterprise', !jalurBoleh('/api/ai/tanya', pro) && jalurBoleh('/api/ai/tanya', entS) && !jalurBoleh('/api/android', pro));

  console.log('\nAlat AV Solution Tools per lisensi');
  cek('fitur kuncian kantor: Immersive & Blending, LED Configurator, Product Comparison', FITUR_AV.filter(f => f.kuncian).map(f => f.kunci).join() === 'immersive,led,banding');
  cek('tanpa daftar alat: hanya alat umum yang terbuka', FITUR_AV_BAWAAN.every(k => fiturAvBoleh(k, entS)) && !fiturAvBoleh('immersive', entS) && !fiturAvBoleh('led', entS) && !fiturAvBoleh('banding', entS));
  const avPilih = { ...entS, fiturAv: ['sld', 'led'] };
  cek('daftar alat lisensi: hanya alat yang dicentang', fiturAvBoleh('sld', avPilih) && fiturAvBoleh('led', avPilih) && !fiturAvBoleh('3d', avPilih) && !fiturAvBoleh('banding', avPilih));
  cek('menu AV Solution Tools mati: semua alat tertutup', !fiturAvBoleh('sld', { ...pro, fiturAv: ['sld'] }));
  cek('server pemilik & server tanpa wajib lisensi: semua alat terbuka', FITUR_AV.every(f => fiturAvBoleh(f.kunci, { sah: true, edisi: 'enterprise', pemilik: true }) && fiturAvBoleh(f.kunci, null)));
  cek('API LED & Product Comparison ikut dijaga proxy', !jalurBoleh('/api/tools-team/referensi-led', entS) && jalurBoleh('/api/tools-team/referensi-led', avPilih)
    && !jalurBoleh('/api/tools-team/perbandingan/aturan', avPilih) && jalurBoleh('/api/tools-team/pustaka', avPilih) && jalurBoleh('/tools-team', avPilih));
  const isiAv = periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'enterprise', domain: [], fiturAv: ['led', 'sld', 'led'] }, '2026-11-08');
  cek('isian alat AV dirapikan berurutan', isiAv.ok && isiAv.isian.fiturAv?.join() === 'led,sld');
  cek('alat AV tak dikenal & daftar kosong ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'enterprise', domain: [], fiturAv: ['katalog'] }, '2026-11-08').ok
    && !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'enterprise', domain: [], fiturAv: [] }, '2026-11-08').ok);
  const tanpaAv = periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'professional', domain: [], fiturAv: ['led'] }, '2026-11-08');
  cek('alat AV tidak disimpan bila menu AV Solution Tools tidak termasuk', tanpaAv.ok && !tanpaAv.isian.fiturAv);
  const kunciAv = terbit({ fiturAv: ['3d', 'immersive'] });
  const stAv = periksa(kunciAv, 'apa.saja');
  cek('kunci membawa daftar alat AV & terbaca kembali', stAv.sah && stAv.fiturAv?.join() === '3d,immersive' && fiturAvBoleh('immersive', stAv) && !fiturAvBoleh('led', stAv));
  const [aw, isiK] = kunciAv.split('.');
  const palsuAv = `${aw}.${Buffer.from(Buffer.from(isiK.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8').replace('"immersive"', '"immersive","led"')).toString('base64url')}.${kunciAv.split('.')[2]}`;
  cek('menambah alat AV ke kunci = tanda tangan tidak sah', periksa(palsuAv, 'apa.saja').alasan === 'tanda-tangan');
  cek('lisensi lama tanpa daftar alat tetap sah', periksa(terbit({}), 'apa.saja').sah && periksa(terbit({}), 'apa.saja').fiturAv === null);

  console.log('\nIsian License Manager & setup');
  cek('domain dengan http:// ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: ['https://a.com'] }, '2026-11-08').ok);
  cek('edisi tak dikenal ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'gold', domain: [] }, '2026-11-08').ok);
  cek('modul tak dikenal ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: [], modul: ['hack'] }, '2026-11-08').ok);
  const isian = periksaIsianTerbit({ pelanggan: ' PT A ', edisi: 'professional', domain: ['WM.A.com', ''], kedaluwarsa: '2027-01-01', modul: ['tools-team', 'form-bast'] }, '2026-11-08');
  cek('isian dirapikan; menu custom disimpan berurutan', isian.ok && isian.isian.domain.join() === 'wm.a.com' && isian.isian.pelanggan === 'PT A' && isian.isian.modul?.join() === 'form-bast,tools-team');
  const sama = periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: [], modul: ['unit-movement', 'daily-report', 'reminder-schedule', 'ticket-troubleshooting'] }, '2026-11-08');
  cek('centangan sama dengan edisi -> tidak disimpan sebagai custom', sama.ok && !sama.isian.modul);
  cek('menu custom kosong ditolak', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: [], modul: [] }, '2026-11-08').ok);
  cek('Piket tidak bisa dimasukkan ke lisensi pelanggan', !periksaIsianTerbit({ pelanggan: 'PT A', edisi: 'lite', domain: [], modul: ['picket-showroom'] }, '2026-11-08').ok);
  cek('setup: password lemah ditolak', !periksaIsianSetup({ kunci: 'WM1.a.b', perusahaan: 'PT A', nama: 'Admin', username: 'admin', sandi: 'pendek1' }).ok);
  cek('setup: kunci wajib diisi', !periksaIsianSetup({ kunci: '', perusahaan: 'PT A', nama: 'Admin', username: 'admin', sandi: 'rahasiaku123' }).ok);
  cek('setup: isian sah diterima', periksaIsianSetup({ kunci: 'WM1.a.b', perusahaan: 'PT A', nama: 'Admin', username: 'Admin', sandi: 'rahasiaku123' }).ok);

  console.log('\nPenjagaan');
  const proxy = baca('proxy.ts');
  cek('proxy menolak semua jalur bila lisensi tidak sah dan jalur di luar edisi', /!lisensi\.sah\) return tolakLisensi/.test(proxy) && /!jalurBoleh\(pathname, lisensi\)/.test(proxy));
  cek('status lisensi & setup bisa dibuka tanpa sesi', proxy.split('const BEBAS_LISENSI')[1].includes("'/api/lisensi/status'") && proxy.split('const BEBAS_LISENSI')[1].includes("'/api/setup'"));
  cek('db_token tidak diberikan bila lisensi tidak sah', /lisensi\.sah \? issueDbToken/.test(baca('app/api/auth/session/route.ts')) && /lisensi\.sah \? issueDbToken/.test(baca('lib/auth/masuk-server.ts')));
  cek('rahasia WA/Telegram/AI dikunci di luar Enterprise', /fiturAktif\(FITUR_INTEGRASI\)/.test(baca('lib/auth/rahasia-server.ts')));
  cek('tidak ada jalan pintas mode pengembangan', !/pengembangan|NODE_ENV/.test(baca('lib/lisensi/server.ts')));
  cek('pasang kunci hanya admin', /pastikanAdmin\(req\)/.test(baca('app/api/lisensi/route.ts').split('export async function PUT')[1]));
  cek('platform tidak bisa menerbitkan lisensi (License Manager terpisah)', !existsSync('app/api/admin/lisensi/route.ts')
    && !/LISENSI_KUNCI_PRIVAT|terbitkanKunci/.test(baca('app/(portal)/dashboard/_components/admin/LisensiInline.tsx') + baca('app/api/lisensi/route.ts') + baca('lib/lisensi/setup-server.ts')));
  cek('setup tertutup di server pemilik dan sesudah admin ada', /if \(!WAJIB_LISENSI\) return tidakAda\(\)/.test(baca('app/api/setup/route.ts')) && /adaAdmin\(db\)\) return/.test(baca('lib/lisensi/setup-server.ts')));
  cek('lonceng notifikasi ikut modul lisensi', /modulBoleh\(MODUL_LONCENG\[opts\.lonceng\]\)/.test(baca('lib/kelompok/dasar.ts')));
  cek('kartu dasbor, pencarian & antrean ikut modul lisensi', /widgetTersedia\(k\)/.test(baca('lib/pengaturan/dasbor-widget.ts'))
    && /modulBoleh\(kunci\)/.test(baca('app/(portal)/dashboard/_components/cari/useGlobalSearch.ts'))
    && /modulBoleh\(i\.menuKey\)/.test(baca('app/(portal)/dashboard/_components/workcenter/useWorkQueue.ts'))
    && /if \(!modulBoleh\(key\)\) return false/.test(baca('app/(portal)/dashboard/_components/widgets/permissions.ts')));

  cek('widget & pengaturan Piket ikut lisensi', /modulBoleh\('picket-showroom'\) && !canAccessAnalytics/.test(baca('app/(portal)/dashboard/_components/widgets/Widgets.tsx'))
    && /modulBoleh\('picket-showroom'\) && \(/.test(baca('app/(portal)/dashboard/_components/akun/FormEditAkunInline.tsx')));
  cek('server pemilik: banner merah & penyaringan menu tidak pernah aktif', /if \(!WAJIB_LISENSI \|\| !s \|\| s\.pemilik\) return null/.test(baca('components/fitur/Lisensi.tsx'))
    && /if \(!WAJIB_LISENSI \|\| typeof window === 'undefined'\) return true/.test(baca('lib/lisensi/klien.ts')));
  cek('notifikasi pribadi yang menaut ke menu di luar lisensi disembunyikan', /filter\(n => urlBoleh\(n\.action_url\)\)/.test(baca('app/(portal)/dashboard/_components/notifikasi/useMuatNotifikasi.ts')));

  console.log('\nServer pemilik vs paket pelanggan');
  const pemilik = await statusLisensi('work-management-ptsivp.vercel.app', false);
  cek('server pemilik: tanpa kunci tetap Enterprise + menu Database, tidak pernah terkunci', pemilik.sah && pemilik.edisi === 'enterprise' && pemilik.pemilik && menuBoleh('database-pts', pemilik));
  cek('saklar di repo mati (server pemilik)', /WAJIB_LISENSI: boolean = false/.test(baca('lib/lisensi/mode.ts')));
  const lamaEnv = process.env.LISENSI_KUNCI;
  delete process.env.LISENSI_KUNCI;
  pasangPembacaKunci(async () => null);
  const paket = await statusLisensi('wm.pelanggan.com', true);
  cek('paket pelanggan tanpa kunci -> terkunci', !paket.sah && paket.alasan === 'tidak-ada');
  pasangPembacaKunci(async () => { throw new Error('putus'); });
  const putus = await statusLisensi('wm.pelanggan.com', true);
  cek('basis data tak terbaca -> terkunci (bukan terbuka)', !putus.sah && putus.alasan === 'tidak-terbaca');
  pasangPembacaKunci(async () => 'WM1.palsu.palsu');
  cek('kunci palsu di basis data -> terkunci', !(await statusLisensi('wm.pelanggan.com', true)).sah);
  pasangPembacaKunci(null);
  lupakanLisensi();
  if (lamaEnv !== undefined) process.env.LISENSI_KUNCI = lamaEnv;

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
})();
