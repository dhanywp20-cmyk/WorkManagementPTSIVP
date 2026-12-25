import { readFileSync } from 'fs';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info); } };

type Orang = { id: string; full_name: string; username: string; phone_number: string | null };
const PIC: Orang = { id: 'pic-1', full_name: 'Citra Uji', username: 'citra', phone_number: '0833' };
const ADMIN: Orang = { id: 'adm-1', full_name: 'Ani Admin', username: 'ani', phone_number: '0822' };

let admin: Orang[] = [], tolakUnggah: RegExp | null = null, tolakCatat: RegExp | null = null;
let unggahan: string[] = [], catatan: { file_name: string; attachment_category?: string; revision_version?: number }[] = [], wa: { target: string; message: string }[] = [];

const jawab = (isi: unknown, status = 200) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json' } });
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = decodeURIComponent(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const tulis = (init?.method ?? 'GET') === 'POST';
  if (url.includes('/storage/v1/object/')) {
    if (tolakUnggah?.test(url)) return jawab({ statusCode: '500', error: 'Internal', message: 'penyimpanan penuh' }, 500);
    unggahan.push(url.split('/').pop() ?? '');
    return jawab({ Key: url, Id: 'x' });
  }
  if (url.includes('/api/notifikasi/whatsapp/kirim')) { wa.push(JSON.parse(String(init?.body))); return jawab({ ok: true }); }
  if (url.includes('/project_attachments')) {
    if (!tulis) return jawab(catatan.filter(c => c.attachment_category === 'boq').sort((a, b) => (b.revision_version ?? 0) - (a.revision_version ?? 0)).slice(0, 1));
    const baris = JSON.parse(String(init?.body)) as typeof catatan;
    if (baris.some(b => tolakCatat?.test(b.file_name))) return jawab({ code: '57014', message: 'timeout' }, 500);
    catatan.push(...baris);
    return jawab([], 201);
  }
  if (url.includes('/users') && url.includes('or=(')) return jawab(admin);
  if (url.includes('/users') && url.includes('id=in.')) return jawab([PIC].filter(p => url.includes(p.id)));
  return jawab([]);
}) as typeof fetch;

const berkasUji = (nama: string) => new File(['isi'], nama, { type: 'application/pdf' });

(async () => {
  const { pesanLampiranGagal, selesaikanRequestBaru } = await import('../app/(portal)/form-require-project/_components/kirim/sesudah-kirim');
  const penyimpanan = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  Object.assign(globalThis, { window: { sessionStorage: penyimpanan, localStorage: penyimpanan, dispatchEvent: () => true, location: { origin: 'http://localhost', hostname: 'localhost' } } });

  const ruangan = [{ id: 'ruang-b', room_name: 'Ruang Direksi', brand_display: 'Merek Uji', brand_display_pic_id: PIC.id }];
  const rute = { status: 'admin_review', idInternal: null, idInternal2: null, brand: null };
  const jalankan = async (ubah: { rute?: unknown; salesInternal?: unknown[] } = {}) => {
    unggahan = []; catatan = []; wa = [];
    return selesaikanRequestBaru(
      { idRequest: 'req-1', form: { project_name: 'Proyek Uji', room_name: 'Ruang Rapat', sales_name: 'Sari Uji' }, pengguna: { id: 'u-1', full_name: 'Sari Uji', role: 'guest', sales_division: '' }, rute, salesInternal: [], ...ubah } as never,
      { idRequest: 'req-1', pengunggah: 'Sari Uji', namaAman: n => n },
      { fotoSurvey: [berkasUji('survey.pdf')], boqAwal: berkasUji('boq-utama.pdf'), ruangan: ruangan as never, fotoRuangan: { 'ruang-b': [berkasUji('foto-1.pdf'), berkasUji('foto-2.pdf')], 'ruang-dihapus': [berkasUji('foto-lama.pdf')] }, boqRuangan: { 'ruang-b': berkasUji('boq-ruang.pdf'), 'ruang-dihapus': berkasUji('boq-lama.pdf') } },
    );
  };
  const nama = () => catatan.map(c => c.file_name);
  const SEMUA = ['survey.pdf', 'boq-utama.pdf', '[room2] foto-1.pdf', '[room2] foto-2.pdf', '[room2] boq-ruang.pdf'];
  const lengkap = () => SEMUA.every(n => nama().includes(n)) && nama().length === SEMUA.length;

  console.log('\n1. Tidak ada admin yang punya nomor telepon');
  admin = [{ ...ADMIN, phone_number: null }];
  let hasil = await jalankan();
  cek('semua lampiran ruangan tetap tersimpan', lengkap() && unggahan.length === 5, nama());
  cek('berkas ruangan yang sudah dihapus dari form tidak ikut diunggah', !unggahan.some(n => n.includes('lama')), unggahan);
  cek('tidak ada yang dilaporkan gagal', hasil.length === 0, hasil);
  cek('PIC brand tetap dikabari lewat WhatsApp', wa.some(w => w.target === PIC.phone_number && w.message.includes('Ruang Direksi')), wa);
  cek('BOQ ruangan mendapat versi sesudah BOQ utama', catatan.filter(c => c.attachment_category === 'boq').map(c => c.revision_version).join() === '1,2');

  await jalankan({ rute: { ...rute, status: 'internal_review' }, salesInternal: [{ id: 's-1', full_name: 'Rudi Uji', phone_number: '0844' }] });
  cek('Sales Internal tetap menerima permintaan review', wa.some(w => w.target === '0844' && /PERLU REVIEW/.test(w.message)), wa);

  console.log('\n2. Admin punya nomor telepon');
  admin = [ADMIN];
  hasil = await jalankan();
  cek('admin dikabari satu kali, lampiran lengkap', wa.filter(w => w.target === ADMIN.phone_number).length === 1 && lengkap() && hasil.length === 0, { hasil, nama: nama() });

  console.log('\n3. Kegagalan dilaporkan, berkas lain tetap diproses');
  tolakUnggah = /foto-1/;
  hasil = await jalankan();
  cek('unggahan yang ditolak penyimpanan dilaporkan', hasil.join() === 'foto-1.pdf', hasil);
  cek('foto berikutnya dan BOQ ruangan tetap tersimpan', ['[room2] foto-2.pdf', '[room2] boq-ruang.pdf'].every(n => nama().includes(n)), nama());
  cek('PIC brand tetap dikabari', wa.some(w => w.target === PIC.phone_number));
  tolakUnggah = null; tolakCatat = /^survey|boq-ruang/;
  hasil = await jalankan();
  cek('berkas terunggah tetapi gagal dicatat juga dilaporkan', hasil.join() === 'survey.pdf,boq-ruang.pdf', hasil);
  tolakCatat = null; tolakUnggah = /boq-initial/;
  hasil = await jalankan();
  cek('BOQ utama yang gagal dilaporkan', hasil.join() === 'boq-utama.pdf', hasil);

  console.log('\n4. Pesan untuk pengguna');
  cek('menyebut jumlah dan nama berkas', /terkirim, tetapi 2 berkas gagal disimpan: a\.pdf, b\.pdf\. Unggah ulang/.test(pesanLampiranGagal(['a.pdf', 'b.pdf'])));
  cek('daftar panjang dipersingkat', /5 berkas gagal disimpan: a, b, c dan 2 lainnya\./.test(pesanLampiranGagal(['a', 'b', 'c', 'd', 'e'])));

  const kait = readFileSync('app/(portal)/form-require-project/_components/hooks/useKirimRequest.ts', 'utf8');
  cek('halaman menampilkan kegagalan sebagai pengganti pesan berhasil', /if \(lampiranGagal\.length\) notify\('error', pesanLampiranGagal\(lampiranGagal\)\);\s*else notify\('success'/.test(kait));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
})();
