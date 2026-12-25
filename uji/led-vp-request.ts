import { readFileSync } from 'fs';
import { cariVP, VIDEO_PROCESSOR, type Hardware } from '@/lib/av/hitung/inti';
import { sinkronkanTautanScreen, teksSinkron } from '@/lib/request-desain/sinkron-screen';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

type Baris = Record<string, unknown>;
function dbPalsu(tabel: Record<string, Baris[]>) {
  return { from: (nama: string) => {
    const saring: ((b: Baris) => boolean)[] = [];
    let ubah: Baris | null = null;
    const q = {
      select: () => q,
      eq: (k: string, v: unknown) => { saring.push(b => b[k] === v); return q; },
      in: (k: string, v: unknown[]) => { saring.push(b => v.includes(b[k])); return q; },
      update: (x: Baris) => { ubah = x; return q; },
      insert: async (x: Baris) => { (tabel[nama] ??= []).push(x); return { error: null }; },
      then: (lanjut: (h: { data: Baris[]; error: null }) => unknown) => {
        const kena = (tabel[nama] ?? []).filter(b => saring.every(s => s(b)));
        if (ubah) kena.forEach(b => Object.assign(b, ubah));
        return Promise.resolve({ data: kena.map(b => ({ ...b })), error: null as null }).then(lanjut);
      },
    };
    return q;
  } } as unknown as Parameters<typeof sinkronkanTautanScreen>[0];
}

const svg = (vp: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text>${vp}</text></svg>`;

void (async () => {
console.log('\n1. VX400 biasa tidak lagi berubah menjadi VX400 Pro');
const vx400: Hardware = { nama: 'VX400', maksPx: 2_600_000, port: 4, senderBawaan: true, ket: 'Kustom' };
cek('VX400 yang ada di referensi dipakai apa adanya', cariVP([...VIDEO_PROCESSOR, vx400], 'VX400') === vx400);
cek('berkas lama tanpa VX400 di referensi tetap terbaca sebagai VX400 Pro', cariVP(VIDEO_PROCESSOR, 'VX400')?.nama === 'VX400 Pro');
cek('kosong atau tidak dikenal = tanpa VP', cariVP(VIDEO_PROCESSOR, '') === null && cariVP(VIDEO_PROCESSOR, 'XX') === null);
cek('membuka berkas tidak mengganti nama VP', !/NAMA_VP_LAMA/.test(readFileSync('app/(portal)/tools-team/_components/led/useIsianLED.ts', 'utf8')));

console.log('\n2. Simpan hitungan = gambar di Request Design ikut baru');
const tabel: Record<string, Baris[]> = {
  request_screen_connection: [
    { id: 't1', request_id: 'r1', room_idx: 0, led_id: 'L', nama: 'lama', svg: svg('VX400 Pro'), updated_at: 'lama' },
    { id: 't2', request_id: 'r1', room_idx: 1, led_id: 'L', nama: 'lama', svg: svg('VX400 Pro'), updated_at: 'lama' },
    { id: 't3', request_id: 'r2', room_idx: 0, led_id: 'lain', nama: 'lain', svg: svg('H2'), updated_at: 'lama' },
  ],
  project_requests: [{ id: 'r1', project_name: 'P', room_name: 'Lobby', status: 'in_progress', rooms: [{ room_name: 'Rapat', status: 'completed' }] }],
};
const [t1, t2, t3] = tabel.request_screen_connection;
const db = dbPalsu(tabel), akun = { id: 'u', nama: 'Uji', role: 'team' };
const sumber = { id: 'L', nama: 'BPN', svg: svg('VX400'), updated_at: '2026-12-17T14:00:00Z' };
const h = await sinkronkanTautanScreen(db, sumber, akun);
cek('ruangan berjalan diperbarui ke VX400', t1.svg === svg('VX400') && t1.nama === 'BPN' && t1.sumber_diubah_at === sumber.updated_at && t1.updated_at !== 'lama');
cek('ruangan Completed tetap terkunci', t2.svg === svg('VX400 Pro') && t2.updated_at === 'lama');
cek('tautan hitungan lain tidak tersentuh', t3.svg === svg('H2'));
cek('hasilnya dihitung dan diberi tahu', h.diperbarui === 1 && h.terkunci === 1 && h.gagal === 0 && /1 Request Design ikut diperbarui/.test(teksSinkron(h)) && /terkunci/.test(teksSinkron(h)));
cek('tercatat satu kali di riwayat', tabel.audit_trail?.length === 1);
await sinkronkanTautanScreen(db, { ...sumber, updated_at: '2026-12-17T15:00:00Z' }, akun);
cek('simpan ulang tanpa perubahan gambar tidak menambah riwayat, tanda versi tetap maju', tabel.audit_trail.length === 1 && t1.sumber_diubah_at === '2026-12-17T15:00:00Z');
const tamu = await sinkronkanTautanScreen(db, { ...sumber, svg: svg('H9') }, { ...akun, role: 'guest' });
cek('akun di luar tim PTS tidak mengubah request', tamu.diperbarui === 0 && t1.svg === svg('VX400'));

console.log('\n3. Cetak & .zip mengambil tautan terbaru dari server');
const F = 'app/(portal)/form-require-project/_components/';
cek('cetak', /tautanScreenTerbaru\(asli\.id, screen\)/.test(readFileSync(`${F}dokumen/cetak-request.ts`, 'utf8')));
cek('.zip', /tautanScreenTerbaru\(selectedRequest\.id, screen\)/.test(readFileSync(`${F}dokumen/paket-unduhan.ts`, 'utf8')));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
})();
