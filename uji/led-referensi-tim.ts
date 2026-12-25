import { readFileSync } from 'fs';
import { BAWAAN_REF_LED, gabungPerubahan, kunciBaris, lengkapiRefLama, masalahRef, namaUnik, pemilikBaru, selisihRef, terapkanHak } from '../lib/av/led/referensi';
import { bereskanKembar, cariKembar } from '../lib/av/led/referensi-kembar';
import { bersihkanReferensiLED, pulihkanReferensiLED, type RefLED } from '../lib/tools/desain-ruang';
import { ubahSetelanBersama } from '../lib/pengaturan/setelan-bersama-server';
import type { ModulLED } from '../lib/av/hitung/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const B = BAWAAN_REF_LED;
const modul = (kode: string, model: string): ModulLED => ({ kode, model, unit: 'cabinet', pitch: 10, w: 960, h: 960, pxW: 96, pxH: 96, tipe: 'Outdoor', guna: 'Billboard' });
const dengan = (r: RefLED, ...m: ModulLED[]): RefLED => ({ ...r, modul: [...r.modul, ...m] });
const ada = (r: RefLED, model: string) => r.modul.some(m => m.model === model);
const micro = modul('P10', 'MICROVISION'), tani = modul('P5', 'TANILED');
const lewatJson = (r: RefLED): RefLED => bersihkanReferensiLED(JSON.parse(JSON.stringify(r, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).reverse()) : v))))!;

console.log('\n1. Tambahan beberapa orang tidak saling menimpa');
{
  const a = gabungPerubahan({ dasar: B, isi: dengan(B, micro), sekarang: B });
  const b = gabungPerubahan({ dasar: B, isi: dengan(B, tani), sekarang: a });
  cek('tambahan A & B sama-sama ada walau B mulai dari data lama', ada(b, 'MICROVISION') && ada(b, 'TANILED') && b.modul.length === B.modul.length + 2);
  cek('urutan kunci JSON (jsonb) tidak dianggap perubahan', selisihRef(B, lewatJson(B)).total === 0);
  cek('baris yang dihapus tim tidak hidup lagi dari draf lama', !ada(gabungPerubahan({ dasar: a, isi: dengan(a, tani), sekarang: B }), 'MICROVISION'));
  const diubahTim = { ...a, modul: a.modul.map(m => (m.model === 'MICROVISION' ? { ...m, guna: 'baru' } : m)) };
  cek('perubahan tim pada baris lain ikut terbaca', gabungPerubahan({ dasar: a, isi: dengan(a, tani), sekarang: diubahTim }).modul.find(m => m.model === 'MICROVISION')?.guna === 'baru');
  const sisip = { ...B, modul: [micro, ...B.modul] };
  cek('urutan baris tidak melompat saat mengetik', gabungPerubahan({ dasar: B, isi: sisip, sekarang: B }).modul[0].model === 'MICROVISION');
}

console.log('\n2. Draf lama di browser (tabel penuh) diselamatkan');
{
  const tim = { ...dengan(B, tani), modul: dengan(B, tani).modul.map((m, i) => (i === 0 ? { ...m, guna: 'versi Admin' } : m)) };
  const lama = dengan({ ...B, modul: B.modul.slice(2) }, micro);
  const h = gabungPerubahan({ dasar: B, isi: lama, sekarang: tim, lama: true });
  cek('modul buatan tim terselamatkan', ada(h, 'MICROVISION'));
  cek('data tim yang lebih baru tetap menang & tidak ada yang terhapus', ada(h, 'TANILED') && h.modul[0].guna === 'versi Admin' && h.modul.length === tim.modul.length + 1);
  cek('draf yang sama dengan tabel bawaan tidak dianggap perubahan', selisihRef(tim, gabungPerubahan({ dasar: B, isi: B, sekarang: tim, lama: true })).total === 0);
  const rusak = { modul: [...B.modul, { ...micro, kode: '' }, micro], kartu: B.kartu, vp: B.vp };
  cek('satu baris rusak tidak membuang seluruh tabel', bersihkanReferensiLED(rusak) === null && pulihkanReferensiLED(rusak)?.modul.length === B.modul.length + 1);
}

console.log('\n3. Hak ubah: pembuat baris atau Admin');
{
  const tim = dengan(B, micro), kunci = kunciBaris(tim).modul.at(-1)!;
  const akunA = { id: 'a', nama: 'A' }, pemilik = pemilikBaru(B, tim, {}, akunA);
  cek('baris baru tercatat milik penambahnya', pemilik[kunci]?.id === 'a' && Object.keys(pemilik).length === 1);
  const gabung = dengan({ ...tim, modul: tim.modul.slice(1).map(m => (m.model === 'MICROVISION' ? { ...m, pxW: 999 } : m)) }, tani);
  const orang = (id: string) => terapkanHak({ sekarang: tim, gabung, bolehUbah: k => pemilik[k]?.id === id });
  const b = orang('b');
  cek('akun lain: ubah & hapus dilewati, tambahan tetap masuk', b.dilewati === 2 && ada(b.hasil, 'TANILED') && b.hasil.modul.length === tim.modul.length + 1 && b.hasil.modul.find(m => m.model === 'MICROVISION')?.pxW === 96);
  cek('pembuat boleh mengubah barisnya sendiri', orang('a').dilewati === 1 && orang('a').hasil.modul.find(m => m.model === 'MICROVISION')?.pxW === 999);
  cek('Admin boleh semuanya', terapkanHak({ sekarang: tim, gabung, bolehUbah: () => true }).dilewati === 0);
  cek('kepemilikan bertahan saat orang lain menyimpan', pemilikBaru(tim, dengan(tim, tani), pemilik, { id: 'b', nama: 'B' })[kunci].id === 'a');
}

console.log('\n4. Pesan isian yang salah');
{
  cek('tabel bawaan sah', masalahRef(B) === null);
  cek('kode kosong disebut', /Pitch masih kosong/.test(masalahRef(dengan(B, modul('', 'X'))) ?? ''));
  cek('dobel disebut beserta nomor barisnya', new RegExp(`kembar di baris ${B.modul.length + 1}, ${B.modul.length + 2}`).test(masalahRef(dengan(B, micro, { ...micro, model: 'microvision' })) ?? ''));
  cek('dobel: baris kedua tetap dianggap tambahan', selisihRef(B, dengan(B, { ...B.modul[0] })).tambah === 1);
  cek('nama baru unik', namaUnik('P baru', ['P baru', 'p baru 2']) === 'P baru 3' && namaUnik('P baru', []) === 'P baru');
  cek('VP susulan hanya dilengkapi untuk data lama', lengkapiRefLama({ ...B, vp: B.vp.filter(v => !v.nama.startsWith('H')) }).vp.length === B.vp.length);
}

console.log('\n4b. Baris kembar ditunjuk & dibereskan');
{
  const kecil: ModulLED = { ...modul('P 2.5', 'Microvision'), pitch: 2.5, w: 640, h: 360, pxW: 256, pxH: 144 }, besar = { ...kecil, model: 'MICROVISION', h: 480, pxH: 192 };
  const r = dengan(B, kecil, besar, { ...kecil, guna: 'lain' }), n = B.modul.length, [k] = cariKembar(r);
  cek('nomor baris & bedanya disebut', cariKembar(r).length === 1 && k.baris.join() === `${n},${n + 1},${n + 2}` && !k.sama && k.beda.includes('ukuran 640×360 mm / 640×480 mm'));
  const b = bereskanKembar(r, B);
  cek('spesifikasi sama digabung, yang beda diberi ukuran', b.digabung === 1 && b.dibedakan === 1 && ada(b.hasil, 'Microvision') && ada(b.hasil, 'MICROVISION 640×480') && b.hasil.modul.length === n + 2);
  cek('hasilnya bisa dikirim & tabel bawaan tidak berubah', masalahRef(b.hasil) === null && selisihRef(B, b.hasil).ubah === 0 && selisihRef(B, b.hasil).tambah === 2);
  const tim = dengan(B, besar);
  cek('baris milik tim dipertahankan walau urutannya belakangan', ada(bereskanKembar(dengan(B, kecil, besar), tim).hasil, 'MICROVISION') && ada(bereskanKembar(dengan(B, kecil, besar), tim).hasil, 'Microvision 640×360'));
  const kirimA = gabungPerubahan({ dasar: B, isi: dengan(B, kecil), sekarang: B }), kecil2 = { ...kecil, h: 480, pxH: 192 };
  for (const lama of [false, true]) {
    const h = gabungPerubahan({ dasar: B, isi: dengan(B, kecil2), sekarang: kirimA, lama });
    cek(`nama sama dari orang lain, ukuran beda: dua-duanya selamat${lama ? ' (draf lama)' : ''}`, h.modul.filter(m => m.model?.startsWith('Microvision')).map(m => m.h).join() === '360,480' && selisihRef(kirimA, h).ubah === 0);
    cek('dikirim lagi oleh orang ketiga: tidak berlipat', gabungPerubahan({ dasar: B, isi: dengan(B, kecil2), sekarang: h, lama }).modul.length === h.modul.length);
  }
  const brand = { ...dengan(B, { ...kecil, brand: 'Skyworth' }, { ...kecil, brand: 'SKYWORTH' }), brand: [...B.brand!, { nama: 'Skyworth', sendiri: false }, { nama: 'SKYWORTH', sendiri: false }] };
  const bb = bereskanKembar(brand, B);
  cek('brand beda huruf besar/kecil disatukan', masalahRef(brand) !== null && masalahRef(bb.hasil) === null && bb.hasil.brand!.length === B.brand!.length + 1 && bb.hasil.modul.length === n + 1);
  const vp = { ...B.vp[0], port: B.vp[0].port + 1 }, hw = bereskanKembar({ ...B, vp: [...B.vp, vp, { ...B.vp[0] }] }, B);
  cek('video processor kembar ikut beres', hw.digabung === 1 && hw.hasil.vp.at(-1)!.nama === `${vp.nama} ${vp.port} LAN`);
  cek('hanya satu kelompok yang dibereskan bila diminta', cariKembar(bereskanKembar({ ...r, vp: [...B.vp, vp] }, B, k.kunci).hasil).length === 1);
}

async function serentak() {
  console.log('\n5. Simpan serentak ke server');
  let baris: { value: unknown; updated_at: string } | null = null;
  const jeda = () => new Promise(r => setTimeout(r, 2));
  const db = { from: () => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => { await jeda(); return { data: baris && { ...baris }, error: null }; } }) }),
    insert: async (x: { value: unknown; updated_at: string }) => { await jeda(); if (baris) return { error: { code: '23505', message: 'dobel' } }; baris = { value: x.value, updated_at: x.updated_at }; return { error: null }; },
    update: (x: { value: unknown; updated_at: string }) => ({ eq: () => ({ eq: (_k: string, pada: string) => ({ select: async () => {
      await jeda(); if (baris?.updated_at !== pada) return { data: [], error: null }; baris = { ...x }; return { data: [{}], error: null };
    } }) }) }),
  }) } as unknown as Parameters<typeof ubahSetelanBersama>[0];
  const tambah = (n: number) => ubahSetelanBersama(db, 'k', v => ({ tulis: [...((v as number[] | null) ?? []), n], hasil: n }));
  const h = await Promise.all([tambah(1), tambah(2), tambah(3), tambah(4)]);
  cek('empat simpanan bersamaan semuanya tercatat', h.every(x => x.ok) && [...((baris as { value: number[] } | null)?.value ?? [])].sort().join() === '1,2,3,4');
  const batal = await ubahSetelanBersama(db, 'k', () => ({ batal: 'penuh', status: 409 }));
  cek('penolakan diteruskan tanpa menulis', !batal.ok && batal.alasan === 'penuh' && batal.status === 409);
}

void serentak().then(() => {
  const rute = readFileSync('app/api/tools-team/referensi-led/route.ts', 'utf8'), produk = readFileSync('app/api/tools-team/produk/route.ts', 'utf8');
  cek('rute referensi & produk menulis lewat ubahSetelanBersama, bukan upsert', [rute, produk].every(x => x.includes('ubahSetelanBersama') && !x.includes('.upsert(')));
  cek('simpan referensi terbuka untuk tim, pimpinan hanya lihat', rute.includes('if (akun.pimpinan) return gagal(PESAN_HANYA_LIHAT, 403)') && !rute.includes('menyimpan referensi untuk seluruh tim'));
  console.log(`\n${lulus} lulus, ${gagal} gagal`);
  if (gagal) process.exit(1);
});
