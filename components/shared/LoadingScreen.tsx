'use client';

import { useEffect, useState } from 'react';

/* Pemuat (loading) seragam untuk semua menu.
   - Satu bentuk: lingkaran warna merek yang berputar sambil busurnya memanjang-memendek, jadi selalu terlihat
     "hidup" (bukan cincin statis yang terkesan macet).
   - Kalau memuat terlalu lama, teksnya ikut berganti (6 dtk, 15 dtk) dan layar penuh menawarkan tombol muat ulang,
     supaya pengguna tahu sistem masih bekerja, bukan hang.
   - Gaya & keyframes ada di globals.css (.pemuat-*), tetap berputar walau "kurangi animasi" aktif (lebih pelan). */

type Ukuran = 'kecil' | 'sedang' | 'besar';
const PX: Record<Ukuran, number> = { kecil: 16, sedang: 32, besar: 44 };

export function PutaranMemuat({ ukuran = 'sedang', className = '', warna }: {
  ukuran?: Ukuran | number;
  className?: string;
  /** Hanya untuk latar gelap/berwarna (mis. putih di atas kartu gradien). Biasanya biarkan kosong. */
  warna?: string;
}) {
  const px = typeof ukuran === 'number' ? ukuran : PX[ukuran];
  return (
    <svg className={`pemuat-putar shrink-0 ${className}`} width={px} height={px} viewBox="0 0 50 50"
      aria-hidden="true" focusable="false" style={warna ? { color: warna } : undefined}>
      <circle className="pemuat-jalur" cx="25" cy="25" r="20" fill="none" strokeWidth="5" />
      <circle className="pemuat-busur" cx="25" cy="25" r="20" fill="none" strokeWidth="5" />
    </svg>
  );
}

/** 0 = normal, 1 = sudah > 6 dtk, 2 = sudah > 15 dtk. */
function useTahapLama() {
  const [tahap, setTahap] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setTahap(1), 6000);
    const b = setTimeout(() => setTahap(2), 15000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return tahap;
}

function PesanLama({ tahap }: { tahap: number }) {
  if (tahap === 0) return null;
  return (
    <p className="pemuat-muncul text-xs leading-snug" style={{ color: 'var(--tinta-3, #94a3b8)' }}>
      {tahap === 1 ? 'Masih memuat, mohon tunggu sebentar…' : 'Koneksi tampaknya lambat. Data tetap sedang diambil.'}
    </p>
  );
}

/** Layar memuat satu menu / halaman penuh (menutupi area isi). */
export function LoadingScreen({ message = 'Memuat…', onRetry }: {
  message?: string;
  /** Aksi tombol "Muat ulang" yang muncul setelah 15 dtk. Bawaan: muat ulang halaman. */
  onRetry?: () => void;
}) {
  const tahap = useTahapLama();
  return (
    <div role="status" aria-live="polite" aria-busy="true"
      className="absolute inset-0 min-h-full flex items-center justify-center z-40 px-4"
      style={{ background: 'var(--latar-halaman)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="pemuat-muncul flex flex-col items-center gap-3 w-full max-w-[18rem] px-8 py-7 rounded-2xl text-center"
        style={{ background: 'var(--permukaan, #fff)', border: '1px solid var(--garis, #e2e8f0)', boxShadow: '0 8px 28px rgba(15,23,42,0.08)' }}>
        <PutaranMemuat ukuran="besar" />
        <div className="space-y-1">
          <p className="text-sm font-semibold tracking-wide" style={{ color: 'var(--tinta, #0f172a)' }}>{message}</p>
          <PesanLama tahap={tahap} />
        </div>
        {tahap >= 2 && (
          <button type="button" onClick={onRetry ?? (() => window.location.reload())}
            className="pemuat-muncul mt-1 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            style={{ color: 'var(--merek-utama, #e11d48)', background: 'var(--merek-utama-tembus, rgba(225,29,72,0.1))' }}>
            Muat ulang
          </button>
        )}
      </div>
    </div>
  );
}

/** Memuat di dalam satu bagian (daftar, tabel, tab, modal). */
export function InlineSpinner({ label = 'Memuat data…', className = 'py-16' }: {
  label?: string;
  /** Jarak/tinggi area, mis. "py-10" atau "h-[420px]". */
  className?: string;
}) {
  const tahap = useTahapLama();
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={`flex items-center justify-center ${className}`}>
      <div className="pemuat-muncul flex flex-col items-center gap-3 text-center px-4">
        <PutaranMemuat ukuran="sedang" />
        <div className="space-y-1">
          {label && <p className="text-sm font-medium" style={{ color: 'var(--tinta-2, #475569)' }}>{label}</p>}
          <PesanLama tahap={tahap} />
        </div>
      </div>
    </div>
  );
}

/** Kartu "Membuka <menu>…" di atas isi lama selama pindah menu. Muncul setelah 0,35 dtk, jadi pindah yang cepat
 *  tetap mulus; pindah yang lama tidak lagi terlihat seperti halaman buram yang macet. */
export function PemuatPindahMenu({ nama }: { nama?: string }) {
  const tahap = useTahapLama();
  return (
    <div role="status" aria-live="polite" aria-busy="true"
      className="absolute inset-0 z-[55] flex items-center justify-center px-4 pointer-events-none">
      <div className="pemuat-muncul flex items-center gap-3 px-5 py-3.5 rounded-2xl max-w-[20rem]"
        style={{ animationDelay: '.35s', background: 'var(--permukaan, #fff)', border: '1px solid var(--garis, #e2e8f0)', boxShadow: '0 12px 32px rgba(15,23,42,0.16)' }}>
        <PutaranMemuat ukuran={30} />
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--tinta, #0f172a)' }}>{nama ? `Membuka ${nama}…` : 'Membuka menu…'}</p>
          <PesanLama tahap={tahap} />
        </div>
      </div>
    </div>
  );
}

/** Memuat sebaris (pengganti teks "Memuat…" polos di bidang kecil). */
export function PemuatTeks({ label = 'Memuat…', className = '' }: { label?: string; className?: string }) {
  return (
    <span role="status" aria-live="polite" aria-busy="true"
      className={`inline-flex items-center gap-2 text-sm ${className}`} style={{ color: 'var(--tinta-3, #94a3b8)' }}>
      <PutaranMemuat ukuran="kecil" />{label}
    </span>
  );
}
