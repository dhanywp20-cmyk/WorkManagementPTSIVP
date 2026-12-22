import { readFileSync } from 'node:fs';
import { hitungKedaluwarsa, periksaIsianTerbit, type Masa } from '../../lib/lisensi/inti';
import { periksaKunci, terbitkanKunci } from '../../lib/lisensi/server';

const arg = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const berkasPrivat = arg('privat');
const privat = process.env.LISENSI_KUNCI_PRIVAT || (berkasPrivat ? readFileSync(berkasPrivat, 'utf8') : '');
if (!privat.trim()) {
  console.error([
    'Pakai: npx tsx scripts/lisensi/terbitkan.ts --privat <berkas> --pelanggan "PT Contoh" --edisi lite|professional|enterprise',
    '       --domain a.com,b.com  (--tahun 1|2|3 | --bulan N | --hari N | --sampai YYYY-MM-DD | tanpa = seumur hidup)',
    '       [--modul ticket-troubleshooting,tools-team]  (menu custom: daftar persis menu yang tampil; kosong = sesuai edisi)',
    '       [--fitur-av 3d,av,sld,cekbarang,pustaka,immersive,led,banding]  (alat AV Solution Tools; kosong = alat umum tanpa kuncian)',
    '       [--demo] [--pemilik]',
  ].join('\n'));
  process.exit(1);
}
const daftarArg = (n: string) => { const v = (arg(n) ?? '').split(',').map(x => x.trim()).filter(Boolean); return v.length ? v : undefined; };
const hariIni = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
const angka = (n: string) => { const v = arg(n); return v ? Number(v) : null; };
const masa: Masa = angka('tahun') ? { satuan: 'tahun', jumlah: angka('tahun')! }
  : angka('bulan') ? { satuan: 'bulan', jumlah: angka('bulan')! }
  : angka('hari') ? { satuan: 'hari', jumlah: angka('hari')! } : null;
if (masa && (!Number.isInteger(masa.jumlah) || masa.jumlah < 1 || masa.jumlah > 1200)) { console.error('Masa berlaku harus bilangan bulat 1 ke atas.'); process.exit(1); }
const cek = periksaIsianTerbit({
  pelanggan: arg('pelanggan'), edisi: arg('edisi'), domain: (arg('domain') ?? '').split(','),
  kedaluwarsa: arg('sampai') ?? hitungKedaluwarsa(hariIni, masa), modul: daftarArg('modul'), fiturAv: daftarArg('fitur-av'),
  pemilik: process.argv.includes('--pemilik'), demo: process.argv.includes('--demo'),
}, hariIni);
if (!cek.ok) { console.error(cek.galat); process.exit(1); }
const { kunci, klaim } = terbitkanKunci(cek.isian, privat);
const contoh = klaim.domain.find(d => !d.includes('*')) ?? 'localhost';
console.log(JSON.stringify(klaim, null, 2));
console.log(`\nPeriksa (${contoh}):`, periksaKunci(kunci, contoh).sah ? 'sah' : 'TIDAK sah');
console.log(`\nKUNCI LISENSI:\n${kunci}`);
