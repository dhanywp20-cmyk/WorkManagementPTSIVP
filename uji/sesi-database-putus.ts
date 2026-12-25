import { NextRequest } from 'next/server';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, JSON.stringify(info).slice(0, 200)); } };

process.env.SUPABASE_JWT_SECRET = 'rahasia-uji';

type Balasan = 'baris' | 'kosong' | 'putus' | 'galat-server' | 'kolom-belum-ada';
const PENGGUNA = { id: 'u-1', username: 'budi', full_name: 'Budi Uji', role: 'team', team_type: 'Team Uji' };
const BESOK = new Date(Date.now() + 86_400_000).toISOString(), KEMARIN = new Date(Date.now() - 86_400_000).toISOString();
let sesi: Balasan = 'baris', profil: Balasan = 'baris', profilMundur: Balasan = 'baris', pimpinan: Balasan = 'baris';
let berakhir = BESOK, tim = PENGGUNA.team_type, sentuhan = 0, dihapus = 0;

const jawab = (isi: unknown, status = 200) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json' } });
function balas(jenis: Balasan, baris: object, satu: boolean): Response {
  if (jenis === 'putus') throw new TypeError('fetch failed: ECONNREFUSED 10.1.2.3');
  if (jenis === 'galat-server') return new Response('<html>upstream 10.1.2.3 timeout</html>', { status: 522 });
  if (jenis === 'kolom-belum-ada') return jawab({ code: '42703', message: 'column users.piket_akses does not exist' }, 400);
  if (jenis === 'kosong') return satu ? jawab({ code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' }, 406) : jawab([]);
  return jawab(satu ? baris : [baris]);
}
const basisData = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = decodeURIComponent(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const satu = (new Headers(init?.headers).get('accept') ?? '').includes('pgrst.object');
  sentuhan++;
  if (init?.method === 'DELETE') { dihapus++; return jawab([]); }
  if (init?.method === 'PATCH') return jawab([]);
  if (url.includes('/user_sessions')) return balas(sesi, { user_id: PENGGUNA.id, expires_at: berakhir }, satu);
  if (url.includes('select=pimpinan')) return balas(pimpinan, { pimpinan: true }, satu);
  return balas(url.includes('piket_akses') ? profil : profilMundur, { ...PENGGUNA, team_type: tim }, satu);
}) as typeof fetch;

const jamAsli = globalThis.setTimeout;
globalThis.setTimeout = ((f: () => void, ms?: number, ...isi: unknown[]) => jamAsli(f, Math.min(ms ?? 0, 5), ...isi)) as typeof setTimeout;

(async () => {
  const { GET } = await import('../app/api/auth/session/route');
  const asli = console.error; console.error = () => {};
  const minta = async (ubah: Partial<Record<'sesi' | 'profil' | 'profilMundur' | 'pimpinan', Balasan>> = {}, opsi: { cookie?: boolean; berakhir?: string; tim?: string } = {}) => {
    sesi = ubah.sesi ?? 'baris'; profil = ubah.profil ?? 'baris'; profilMundur = ubah.profilMundur ?? 'baris'; pimpinan = ubah.pimpinan ?? 'baris';
    berakhir = opsi.berakhir ?? BESOK; tim = opsi.tim ?? PENGGUNA.team_type; sentuhan = 0; dihapus = 0;
    globalThis.fetch = basisData;
    const r = await GET(new NextRequest('http://localhost/api/auth/session', { headers: opsi.cookie === false ? {} : { cookie: 'ivp_session=token-uji' } }));
    const teks = await r.text();
    return { status: r.status, teks, isi: JSON.parse(teks) as { user: { pimpinan?: boolean } | null; db_token?: string | null }, cookie: r.cookies.get('ivp_session'), kepala: r.headers };
  };
  const tertutup = (h: Awaited<ReturnType<typeof minta>>) => h.status === 503 && h.isi.user === null && !h.isi.db_token && !h.cookie && dihapus === 0;

  console.log('\n1. Sesi yang memang tidak sah tetap ditolak');
  let h = await minta({}, { cookie: false });
  cek('tanpa cookie: 401 tanpa menyentuh basis data', h.status === 401 && sentuhan === 0);
  h = await minta({ sesi: 'kosong' });
  cek('sesi tidak terdaftar: 401', h.status === 401 && h.isi.user === null, h);
  h = await minta({}, { berakhir: KEMARIN });
  cek('sesi kedaluwarsa: 401 dan barisnya dihapus', h.status === 401 && dihapus === 1);
  h = await minta({ profil: 'kosong', profilMundur: 'kosong' });
  cek('akun sudah dihapus: 401', h.status === 401 && h.isi.user === null, h);
  h = await minta({}, { tim: 'Pending Approval' });
  cek('akun belum disetujui: 401 dan sesinya dihapus', h.status === 401 && dihapus === 1);

  console.log('\n2. Sesi sah');
  h = await minta();
  cek('200 dengan profil, penanda pimpinan, dan token', h.status === 200 && h.isi.user?.pimpinan === true && !!h.isi.db_token, h);
  h = await minta({ profil: 'kolom-belum-ada', pimpinan: 'kolom-belum-ada' });
  cek('kolom baru belum dipasang: profil lama dipakai', h.status === 200 && h.isi.user?.pimpinan === false, h);

  console.log('\n3. Basis data tidak dapat dihubungi: 503, tanpa akses, sesi tidak dihapus');
  for (const jenis of ['putus', 'galat-server'] as const) {
    h = await minta({ sesi: jenis }); cek(`sesi (${jenis})`, tertutup(h), h);
    h = await minta({ profil: jenis }); cek(`profil (${jenis})`, tertutup(h), h);
    h = await minta({ profil: 'kolom-belum-ada', profilMundur: jenis }); cek(`profil jalur mundur (${jenis})`, tertutup(h), h);
    h = await minta({ pimpinan: jenis }); cek(`penanda pimpinan (${jenis}): hak tulis tidak diberikan karena galat`, tertutup(h), h);
  }
  h = await minta({ sesi: 'putus' });
  cek('rincian galat tidak ikut dikirim ke peramban', !/ECONN|10\.1\.2\.3|fetch failed/.test(h.teks), h.teks);
  cek('jawaban tidak disimpan dan memberi jeda coba ulang', /no-store/.test(h.kepala.get('cache-control') ?? '') && Number(h.kepala.get('retry-after')) > 0);
  console.error = asli;

  console.log('\n4. Peramban: 5xx bukan alasan mengeluarkan pengguna');
  const memori = new Map<string, string>();
  const penyimpanan = { getItem: (k: string) => memori.get(k) ?? null, setItem: (k: string, v: string) => { memori.set(k, v); }, removeItem: (k: string) => { memori.delete(k); } };
  const kejadian: string[] = [];
  Object.assign(globalThis, { sessionStorage: penyimpanan, window: { sessionStorage: penyimpanan, dispatchEvent: (e: Event) => { kejadian.push(e.type); return true; } } });
  const { cekSesiServer, getSession, sambungSesi } = await import('../lib/auth/sesi');
  const { refreshDbToken, SESI_HABIS } = await import('../lib/supabase/klien');
  let antrean: (() => Response)[] = [], panggilan: string[] = [];
  const server = (...isi: (() => Response)[]) => {
    antrean = isi; panggilan = []; kejadian.length = 0;
    globalThis.fetch = (async (u: RequestInfo | URL) => { panggilan.push(String(u)); return (antrean.length > 1 ? antrean.shift()! : antrean[0])(); }) as typeof fetch;
  };
  const sibuk = () => jawab({ user: null }, 503), habis = () => jawab({ user: null }, 401), sah = () => jawab({ user: PENGGUNA, db_token: 'a.b.c' });
  const jaringan = (): Response => { throw new TypeError('Failed to fetch'); };
  const sambung = (dibatalkan = () => false) => { const putus: boolean[] = []; return sambungSesi<typeof PENGGUNA>({ dibatalkan, saatPutus: v => putus.push(v), jedaMs: [1] }).then(user => ({ user, putus })); };

  server(sibuk, jaringan, sah);
  let s = await sambung();
  cek('server kembali: pengguna masuk tanpa login ulang', s.user?.id === PENGGUNA.id && s.putus.join() === 'true,true,false' && getSession()?.id === PENGGUNA.id, s);
  server(sibuk, habis);
  s = await sambung();
  cek('server kembali dan sesi ternyata habis: ke halaman login', s.user === null && s.putus.at(-1) === false, s);
  server(habis);
  s = await sambung();
  cek('401 langsung dianggap habis tanpa mengulang', s.user === null && panggilan.length === 1 && !s.putus.includes(true), s);
  server(sibuk);
  let sisa = 3;
  s = await sambung(() => --sisa < 0);
  cek('berhenti mengulang setelah halaman ditutup', s.user === null && panggilan.length < 5, panggilan.length);
  server(sibuk);
  cek('pemeriksaan sesi di portal: gagal, bukan habis', await cekSesiServer() === 'gagal');
  await refreshDbToken();
  cek('pembaruan token saat 503 tidak memicu sesi habis', !kejadian.includes(SESI_HABIS) && !panggilan.some(p => p.includes('logout')), kejadian);
  server(habis);
  await refreshDbToken();
  cek('pembaruan token saat 401 memicu sesi habis', kejadian.includes(SESI_HABIS));

  console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
})();
