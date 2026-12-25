'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { KeadaanHost } from '@/lib/kuis/live-server';
import { type TemaKuis, useJamServer, useDetak, ukuranTeks } from '@/components/kuis-live/Tema';
import type { ConfirmState } from '@/components';
import { appBaseUrl } from '@/lib/sistem/app-url';
import { tabTampak } from '@/lib/tampilan/tab-tampak';
import type { Tahap, AksiLive } from '@/lib/kuis/live';
import type { KelasEksternal } from '@/lib/kuis/kelas-eksternal';
import { useSkala, keluarLayarPenuh } from './layar-penuh';

export interface LayarHostParams {
  kelas: KelasEksternal;
  onTutup: () => void;
}

export function useLayarHost({ kelas, onTutup }: LayarHostParams) {
  const [host, setHost] = useState<KeadaanHost | null>(null);
  const [tema, setTema] = useState<TemaKuis>({ warna: kelas.tema_warna, logo: kelas.logo_url, latar: kelas.latar_url });
  const [galat, setGalat] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [qr, setQr] = useState('');
  const [penuh, setPenuh] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const { catat, sekarang } = useJamServer();
  const skala = useSkala();
  const sedangMuat = useRef(false);
  const url = `${typeof window !== 'undefined' ? window.location.origin : appBaseUrl()}/kelas/${kelas.token}`;

  const muat = useCallback(async () => {
    if (sedangMuat.current) return;
    sedangMuat.current = true;
    try {
      const t0 = Date.now();
      const r = await fetch(`/api/admin/kelas-eksternal?live=${kelas.id}`, { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setGalat(j.error || 'Gagal memuat.'); return; }
      catat(j.host.sekarang, t0, Date.now());
      setHost(j.host); setGalat('');
      setTema({ warna: j.kelas.tema_warna, logo: j.kelas.logo_url, latar: j.kelas.latar_url });
    } catch { setGalat('Koneksi terputus - mencoba lagi…'); } finally { sedangMuat.current = false; }
  }, [kelas.id, catat]);

  useEffect(() => { void muat(); }, [muat]);
  useEffect(() => {
    void import('qrcode').then(m => m.default.toDataURL(url, { width: 640, margin: 1 })).then(setQr).catch(() => {});
  }, [url]);

  const tahapServer = host?.tahap;
  useEffect(() => {
    const jeda = tahapServer === 'selesai' ? 10_000 : 3000;
    const t = window.setInterval(() => { if (tabTampak()) void muat(); }, jeda);
    return () => window.clearInterval(t);
  }, [tahapServer, muat]);

  useEffect(() => {
    if (!host?.akhirMs || host.tahap === 'siap') return;
    const t = window.setTimeout(() => void muat(), Math.max(0, host.akhirMs + 120 - sekarang()));
    return () => window.clearTimeout(t);
  }, [host?.tahap, host?.akhirMs, muat, sekarang]);

  const berjalan = !!host && host.tahap !== 'lobi' && host.tahap !== 'selesai';
  useDetak(berjalan, 250);

  useEffect(() => {
    const ubah = () => setPenuh(!!document.fullscreenElement);
    ubah();
    document.addEventListener('fullscreenchange', ubah);
    return () => document.removeEventListener('fullscreenchange', ubah);
  }, []);

  const h = host;
  const kini = h?.jedaMs ?? sekarang();
  const dijeda = !!h?.jedaMs;
  const huruf = (teks: string, tangga: [number, number][]) => Math.round(ukuranTeks(teks, tangga) * (skala ? 1 : 0.6));
  const potong = skala ? 'line-clamp-3' : '';
  const tahap: Tahap | null = !h ? null : h.tahap === 'siap' && h.mulaiMs && kini >= h.mulaiMs ? 'soal' : h.tahap;
  const waktuHabis = tahap === 'soal' && !!h?.tutupMs && kini >= h.tutupMs;
  const sisaOtomatis = h?.akhirMs ? Math.max(0, Math.ceil((h.akhirMs - kini) / 1000)) : null;
  const terakhir = !!h && h.indeks + 1 >= h.total;

  const aksi = async (a: AksiLive | 'live_keluarkan', tambahan: Record<string, unknown> = {}) => {
    if (!h || !tahap) return;
    setSibuk(true);
    try {
      const r = await fetch('/api/admin/kelas-eksternal', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aksi: a, id: kelas.id, dari: { tahap, indeks: h.indeks }, ...tambahan }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setGalat(j.error || 'Gagal.');
      else if (j.host) { setHost(j.host); setGalat(''); }
    } catch { setGalat('Koneksi terputus. Coba lagi.'); } finally { setSibuk(false); }
  };

  const akhiri = () => setKonfirmasi({
    message: 'Akhiri kuis sekarang?', description: 'Soal yang belum dimainkan dilewati, podium langsung ditampilkan.',
    confirmLabel: 'Akhiri', danger: true, onConfirm: async () => { setKonfirmasi(null); await aksi('live_akhiri'); },
  });
  const tutup = () => { keluarLayarPenuh(); onTutup(); };
  const pastikan = (message: string, description: string, confirmLabel: string, a: AksiLive) => setKonfirmasi({
    message, description, confirmLabel, danger: true, onConfirm: async () => { setKonfirmasi(null); await aksi(a); },
  });
  const ulangSoal = () => pastikan(`Ulang soal ${(h?.indeks ?? 0) + 1}?`,
    'Soal ini dimainkan lagi dari hitung mundur. Jawaban yang sudah masuk untuk soal ini dianulir dan poinnya dihapus.', 'Ulang soal', 'live_ulang_soal');
  const mundur = () => pastikan(`Kembali ke soal ${h?.indeks ?? 0}?`,
    'Soal sebelumnya dimainkan lagi. Jawaban soal itu dan soal sesudahnya dianulir, papan skor ikut mundur.', 'Mundur', 'live_mundur');
  const dariAwal = () => pastikan('Ulang kuis dari awal?',
    'Kembali ke lobi, pemain tetap terdaftar. Tekan Mulai untuk sesi baru - skor sesi ini tetap tersimpan di Hasil (pilih sesi).', 'Dari awal', 'live_ulang');

  const keteranganOtomatis = dijeda ? 'Dijeda - tekan Lanjutkan bila sudah siap'
    : !h || sisaOtomatis === null ? null
    : tahap === 'siap' ? `Pilihan muncul dalam ${sisaOtomatis}`
      : tahap === 'hasil' ? `Papan skor dalam ${sisaOtomatis}`
        : tahap === 'papan' ? `${terakhir ? 'Podium' : 'Soal berikutnya'} dalam ${sisaOtomatis}`
          : null;

  return {
    tema, galat, sibuk, qr, penuh, konfirmasi, setKonfirmasi, skala, berjalan, h, kini, dijeda, huruf, potong, tahap,
    waktuHabis, terakhir, aksi, akhiri, tutup, ulangSoal, mundur, dariAwal, keteranganOtomatis,
  };
}
