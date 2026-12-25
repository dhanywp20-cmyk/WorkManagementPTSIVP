import { useCallback, useEffect, useMemo, useState } from 'react';
import { BAWAAN_REF_LED, gabungPerubahan, type JenisRef, kunciBaris, lengkapiRefLama, masalahRef, selisihRef, terapkanHak } from '@/lib/av/led/referensi';
import { bereskanKembar, cariKembar } from '@/lib/av/led/referensi-kembar';
import { pulihkanReferensiLED, type RefLED } from '@/lib/tools/desain-ruang';
import { useSegarkanSaatKembali } from '@/lib/tampilan/useSegarkanSaatKembali';

const API = '/api/tools-team/referensi-led';
const KUNCI_LAMA = 'wm_led_referensi';
const KUNCI_DRAF = 'wm_led_referensi_draf';

interface Draf { dasar: RefLED; isi: RefLED }
interface Tim { ref: RefLED; tim: boolean; oleh: string | null; pada: string | null; admin: boolean; bolehTambah: boolean; milik: Set<string>; penambah: Record<string, string> }
interface Jawaban { ok?: boolean; alasan?: string; referensi?: RefLED | null; oleh?: string | null; diubahPada?: string | null; bolehUbah?: boolean; bolehTambah?: boolean;
  milik?: string[]; penambah?: Record<string, string>; dilewati?: number; selisih?: { total: number } }

const TIM_AWAL: Tim = { ref: BAWAAN_REF_LED, tim: false, oleh: null, pada: null, admin: false, bolehTambah: false, milik: new Set(), penambah: {} };

const keTim = (j: Jawaban): Tim => ({
  ref: j.referensi ?? BAWAAN_REF_LED, tim: !!j.referensi, oleh: j.oleh ?? null, pada: j.diubahPada ?? null,
  admin: !!j.bolehUbah, bolehTambah: !!j.bolehTambah, milik: new Set(j.milik ?? []), penambah: j.penambah ?? {},
});

const bacaJson = (kunci: string): unknown => { try { return JSON.parse(localStorage.getItem(kunci) ?? 'null'); } catch { return null; } };
const tulisDraf = (d: Draf | null) => {
  try { if (d) localStorage.setItem(KUNCI_DRAF, JSON.stringify(d)); else localStorage.removeItem(KUNCI_DRAF); } catch { return; }
};
const adalahRef = (x: unknown): x is RefLED => {
  const r = x as RefLED | null;
  return !!r && typeof r === 'object' && Array.isArray(r.modul) && r.modul.length > 0 && Array.isArray(r.kartu) && Array.isArray(r.vp);
};
function bacaDraf(): Draf | null {
  const d = bacaJson(KUNCI_DRAF) as Partial<Draf> | null;
  return d && adalahRef(d.dasar) && adalahRef(d.isi) ? { dasar: d.dasar, isi: d.isi } : null;
}

async function minta(metode: 'GET' | 'PUT' | 'DELETE', body?: unknown): Promise<Jawaban> {
  try {
    const r = await fetch(API, { method: metode, credentials: 'include', cache: 'no-store', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    const j = (await r.json().catch(() => null)) as Jawaban | null;
    return r.ok && j?.ok ? j : { ok: false, alasan: j?.alasan ?? `Server membalas ${r.status}.` };
  } catch { return { ok: false, alasan: 'Tidak terhubung ke server.' }; }
}

function pindahkanLama(t: Tim): Draf | null {
  const lama = pulihkanReferensiLED(bacaJson(KUNCI_LAMA));
  if (!lama || !t.bolehTambah) return null;
  const gabung = gabungPerubahan({ dasar: BAWAAN_REF_LED, isi: lengkapiRefLama(lama), sekarang: t.ref, lama: true });
  const { hasil } = terapkanHak({ sekarang: t.ref, gabung, bolehUbah: k => t.admin || t.milik.has(k) });
  return selisihRef(t.ref, hasil).total ? { dasar: t.ref, isi: hasil } : null;
}

export function useReferensiLED() {
  const [draf, setDraf] = useState<Draf | null>(null);
  const [tim, setTim] = useState<Tim>(TIM_AWAL);
  const [status, setStatus] = useState<'muat' | 'siap' | 'galat'>('muat');
  const [galatMuat, setGalatMuat] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState<{ teks: string; galat: boolean } | null>(null);

  const tulis = useCallback((d: Draf | null) => { setDraf(d); tulisDraf(d); }, []);

  const terima = useCallback((j: Jawaban) => {
    if (!j.ok) { setStatus(s => (s === 'siap' ? s : 'galat')); setGalatMuat(j.alasan ?? 'Gagal memuat.'); return; }
    const t = keTim(j);
    setTim(t); setStatus('siap'); setGalatMuat('');
    if (bacaJson(KUNCI_LAMA) === null) return;
    const d = bacaDraf() ?? pindahkanLama(t);
    if (d) tulis(d);
    try { localStorage.removeItem(KUNCI_LAMA); } catch { return; }
  }, [tulis]);
  const muat = useCallback(async () => { terima(await minta('GET')); }, [terima]);

  useEffect(() => {
    let hidup = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraf(bacaDraf());
    void minta('GET').then(j => { if (hidup) terima(j); });
    return () => { hidup = false; };
  }, [terima]);
  useSegarkanSaatKembali(() => void muat());

  const data = useMemo(() => (draf ? gabungPerubahan({ ...draf, sekarang: tim.ref }) : tim.ref), [draf, tim.ref]);
  const perubahan = useMemo(() => selisihRef(tim.ref, data), [tim.ref, data]);
  const kembar = useMemo(() => cariKembar(data), [data]);
  const baris = useMemo(() => {
    const ada = new Set(Object.values(kunciBaris(tim.ref)).flat());
    const info = (k: string) => ({ baru: !ada.has(k), terkunci: ada.has(k) ? !(tim.admin || tim.milik.has(k)) : !tim.bolehTambah, oleh: tim.penambah[k] ?? '' });
    const k = kunciBaris(data), ganda = new Set(kembar.flatMap(g => g.baris.map(i => `${g.jenis}${i}`)));
    return Object.fromEntries((Object.keys(k) as JenisRef[]).map(j => [j, k[j].map((x, i) => ({ ...info(x), kembar: ganda.has(`${j}${i}`) }))])) as Record<JenisRef, InfoBaris[]>;
  }, [data, tim, kembar]);

  const ubah = (r: RefLED) => { tulis({ dasar: tim.ref, isi: r }); setPesan(null); };
  const reset = () => { tulis(null); setPesan(null); };

  const bereskan = (hanya?: string): RefLED => {
    const { hasil, digabung, dibedakan } = bereskanKembar(data, tim.ref, hanya);
    ubah(hasil);
    setPesan({ teks: [digabung && `${digabung} baris kembar digabung`, dibedakan && `${dibedakan} baris dibedakan namanya`].filter(Boolean).join(', ') + '.', galat: false });
    return hasil;
  };

  const kirimKeTim = async (bereskanDulu = false): Promise<boolean> => {
    const isi = bereskanDulu && kembar.length ? bereskan() : data;
    if (!selisihRef(tim.ref, isi).total) { tulis(null); setPesan({ teks: 'Semua isinya sudah ada di referensi tim.', galat: false }); return true; }
    const masalah = masalahRef(isi);
    if (masalah) { setPesan({ teks: masalah, galat: true }); return false; }
    setSibuk(true); setPesan(null);
    const j = await minta('PUT', { dasar: tim.ref, isi });
    setSibuk(false);
    if (!j.ok) { setPesan({ teks: j.alasan ?? 'Gagal menyimpan ke server.', galat: true }); void muat(); return false; }
    setTim(keTim(j)); setStatus('siap'); setGalatMuat(''); tulis(null);
    const lewat = j.dilewati ? ` ${j.dilewati} perubahan pada baris milik orang lain tidak disimpan (hanya pembuatnya atau Admin).` : '';
    setPesan({ teks: `${j.selisih?.total ?? perubahan.total} perubahan tersimpan untuk seluruh tim.${lewat}`, galat: !!j.dilewati });
    return true;
  };
  const resetTim = async () => {
    setSibuk(true); setPesan(null);
    const j = await minta('DELETE');
    setSibuk(false);
    if (!j.ok) { setPesan({ teks: j.alasan ?? 'Gagal mengubah referensi tim.', galat: true }); return; }
    setTim(keTim(j)); tulis(null); setPesan({ teks: 'Referensi tim dikembalikan ke tabel bawaan.', galat: false });
  };

  return { data, ubah, reset, baris, kembar, bereskan, perubahan, tim, status, galatMuat, muat, kirimKeTim, resetTim, sibuk, pesan };
}

export interface InfoBaris { kembar: boolean; baru: boolean; terkunci: boolean; oleh: string }
export type ReferensiLED = ReturnType<typeof useReferensiLED>;
