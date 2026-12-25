import type { Pilihan } from '@/lib/kuis/kelas-eksternal';
import { useState, useRef, useCallback, useEffect } from 'react';
import { useJamServer, useDetak } from '@/components/kuis-live/Tema';
import { type NilaiIsian, ISIAN_KOSONG } from '../IsianPeserta';
import { panggilKelas, type InfoLive, simpanTokenPeserta } from '../api';

export type JawabanLokal = { sesi: number; indeks: number; mulai: number | null; pilihan: Pilihan; galat?: string };

export interface KuisLiveParams {
  awal: InfoLive;
  token: string;
}

export function useKuisLive({ awal, token }: KuisLiveParams) {
  const [info, setInfo] = useState(awal);
  const [nama, setNama] = useState('');
  const [isian, setIsian] = useState<NilaiIsian>(ISIAN_KOSONG);
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState('');
  const [lokal, setLokal] = useState<JawabanLokal | null>(null);
  const { catat, sekarang } = useJamServer();
  const sedangMuat = useRef(false);
  const muatLagi = useRef(false);

  const segarkan = useCallback(async () => {
    if (sedangMuat.current) { muatLagi.current = true; return; }
    sedangMuat.current = true;
    try {
      do {
        muatLagi.current = false;
        const t0 = Date.now();
        const r = await panggilKelas<InfoLive>(token);
        if (r.ok && r.data.live) { catat(r.data.live.sekarang, t0, Date.now()); setInfo(r.data); }
      } while (muatLagi.current);
    } finally { sedangMuat.current = false; }
  }, [token, catat]);

  useEffect(() => { void segarkan(); }, [segarkan]);

  const live = info.live;
  useEffect(() => {
    const jeda = live.tahap === 'selesai' ? 15_000 : live.tahap === 'lobi' ? 3_000 : 5_000;
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void segarkan(); }, jeda);
    const kembali = () => { if (document.visibilityState === 'visible') void segarkan(); };
    document.addEventListener('visibilitychange', kembali);
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', kembali); };
  }, [live.tahap, segarkan]);

  useEffect(() => {
    if (!live.akhirMs || live.tahap === 'siap') return;
    const tunggu = live.akhirMs + 200 + Math.random() * 600 - sekarang();
    const t = window.setTimeout(() => void segarkan(), Math.max(0, tunggu));
    return () => window.clearTimeout(t);
  }, [live.tahap, live.akhirMs, live.indeks, segarkan, sekarang]);

  useDetak(live.tahap === 'siap' || live.tahap === 'soal', 200);

  const kini = live.jedaMs ?? sekarang();
  const dijeda = !!live.jedaMs;
  const tahap = live.tahap === 'siap' && live.mulaiMs && kini >= live.mulaiMs ? 'soal' : live.tahap;
  const waktuHabis = tahap === 'soal' && !!live.tutupMs && kini >= live.tutupMs;
  const lokalIni = lokal && lokal.sesi === live.sesi && lokal.indeks === live.indeks && lokal.mulai === live.mulaiMs ? lokal : null;
  const pilihanku: Pilihan | null = live.jawabanSaya?.pilihan ?? (lokalIni && !lokalIni.galat ? lokalIni.pilihan : null);
  const tema = info.kelas.tema;

  const jawab = async (p: Pilihan) => {
    if (pilihanku || lokalIni || waktuHabis || dijeda) return;
    const k: JawabanLokal = { sesi: live.sesi, indeks: live.indeks, mulai: live.mulaiMs, pilihan: p };
    setLokal(k); setPesan('');
    try { navigator.vibrate?.(30); } catch {  }
    for (let coba = 0; coba < 3; coba++) {
      const r = await panggilKelas<{ pilihan: Pilihan }>(token, { aksi: 'jawab', indeks: k.indeks, pilihan: p });
      if (r.ok) { setLokal({ ...k, pilihan: r.data.pilihan }); return; }
      if (r.status === 401) { setLokal(null); void segarkan(); return; }
      if (r.status >= 400 && r.status < 500) { setLokal({ ...k, galat: r.data.error || 'Jawaban tidak terkirim.' }); return; }
      await new Promise(res => setTimeout(res, 500));
    }
    setLokal(null);
    setPesan('Koneksi terputus - tekan jawaban Anda lagi.');
  };

  const masuk = async () => {
    setSibuk(true); setPesan('');
    const r = await panggilKelas<{ token: string; nama: string }>(token, { aksi: 'daftar', nama, ...isian });
    if (!r.ok) { setSibuk(false); setPesan(r.data.error || 'Gagal masuk.'); return; }
    simpanTokenPeserta(token, r.data.token);
    await segarkan();
    setSibuk(false);
  };

  return {
    info, nama, setNama, isian, setIsian, sibuk, pesan, live, kini, dijeda, tahap, waktuHabis, lokalIni, pilihanku,
    tema, jawab, masuk,
  };
}
