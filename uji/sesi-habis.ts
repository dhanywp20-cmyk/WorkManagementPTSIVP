import { existsSync, readFileSync } from 'fs';
import { SESSION_DURATION_MS } from '../lib/pengguna/wewenang';
import { SESSION_HOURS } from '../lib/auth/masuk-server';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (f: string) => readFileSync(f, 'utf8');

console.log('\n1. Sesi praktis tidak habis');
cek('cookie & baris sesi 30 hari sejak terakhir aktif', SESSION_HOURS === 30 * 24);
{
  const rute = readFileSync('app/api/auth/session/route.ts', 'utf8');
  cek('sesi diperpanjang (sliding) saat /api/auth/session dipanggil', /update\(\{ expires_at/.test(rute) && /cookies\.set\('ivp_session'/.test(rute));
}
cek('jam sesi di peramban sama dengan cookie', SESSION_DURATION_MS === SESSION_HOURS * 3600 * 1000);
cek('banner "Sesi akan berakhir / Perpanjang Sesi" dihapus', !existsSync('app/_components/SessionExpiryBanner.tsx')
  && !/SessionExpiryBanner/.test((baca('app/(portal)/_kerangka/KerangkaPortal.tsx') + baca('app/(portal)/_kerangka/useKerangkaPortal.ts'))));

console.log('\n2. Cookie hilang -> layar masuk, bukan menu macet');
const portal = (baca('app/(portal)/_kerangka/KerangkaPortal.tsx') + baca('app/(portal)/_kerangka/useKerangkaPortal.ts'));
const awalEfek = portal.lastIndexOf('useEffect(', portal.indexOf('void cekSesiServer()'));
const efek = portal.slice(awalEfek, portal.indexOf('}, [pathname, sedangPindah, isLoggedIn, sesiBerakhir, router]);', awalEfek) + 70);
cek('server ditanya HANYA bila alamat membawa ?lanjut= (tanpa polling)',
  /const lanjut = new URLSearchParams\(window\.location\.search\)\.get\('lanjut'\);\s*if \(!lanjut\) return;/.test(efek) && /cekSesiServer\(\)/.test(efek) && !/setInterval/.test(efek));
cek('401 -> layar masuk (sesiBerakhir)', /if \(hasil === 'habis'\) sesiBerakhir\(\);/.test(efek));
cek('masih sah -> lanjut ke halaman tujuan yang aman', /tujuanLanjutAman\(lanjut\)/.test(efek) && /router\.replace\(tujuan\)/.test(efek));
cek('diperiksa sesudah setiap perpindahan selesai', /\}, \[pathname, sedangPindah, isLoggedIn, sesiBerakhir, router\]\);/.test(efek));
cek('sesiBerakhir melepas tujuan menu (jaring pengaman 12 dtk tidak memuat ulang)', /setTujuanMenu\(null\); urlTujuan\.current = null;/.test(portal));
cek('Keluar memakai jalur yang sama', /const handleLogout = \(\) => \{\s*sesiBerakhir\(\);\s*router\.push\('\/dashboard'\);/.test(portal));
cek('sesudah login kembali ke ?lanjut=', /const lanjut = tujuanLanjutAman\(new URLSearchParams\(window\.location\.search\)\.get\('lanjut'\)\);\s*if \(lanjut\) router\.replace\(lanjut\);/.test(portal));
cek('proxy.ts tetap memasang ?lanjut= saat cookie tidak ada', /keLogin\.searchParams\.set\('lanjut'/.test(baca('proxy.ts')));
const proxy = baca('proxy.ts');
cek('proxy: /api selalu lewat proxy', /matcher: \[\s*'\/api\/:path\*',/.test(proxy));
cek('proxy: pindah menu (header RSC) & berkas statis tidak lewat proxy (fungsi Node bom1)',
  /missing: \[\{ type: 'header', key: 'rsc' \}\]/.test(proxy) && /\(\?!api\/\|_next\/static/.test(proxy) && /png\|jpe\?g/.test(proxy));
const klien = baca('lib/supabase/klien.ts');
cek('401 saat token diperbarui -> event SESI_HABIS', /if \(res\.status === 401\) \{ window\.dispatchEvent\(new Event\(SESI_HABIS\)\); return; \}/.test(klien));
cek('portal mendengar SESI_HABIS -> layar masuk', /window\.addEventListener\(SESI_HABIS, sesiBerakhir\)/.test(portal) && /removeEventListener\(SESI_HABIS, sesiBerakhir\)/.test(portal));
const auth = baca('lib/auth/sesi.ts');
cek('cekSesiServer: hanya 401 dianggap habis (sinyal jelek bukan alasan keluar)', /if \(res\.status === 401\) return 'habis';\s*if \(!res\.ok\) return 'gagal';/.test(auth));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
