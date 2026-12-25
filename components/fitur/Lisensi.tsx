'use client';
import { useEffect, useState } from 'react';
import { HARI_PERINGATAN, LABEL_ALASAN, statusKosong } from '@/lib/lisensi/inti';
import { NAMA_EDISI } from '@/lib/lisensi/edisi';
import { setelLisensiKlien, type StatusLisensiKlien } from '@/lib/lisensi/klien';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';

export type { StatusLisensiKlien } from '@/lib/lisensi/klien';

let muat: Promise<StatusLisensiKlien> | null = null;
let terakhir: StatusLisensiKlien | undefined;

export function muatLisensi(ulang = false): Promise<StatusLisensiKlien> {
  if (!muat || ulang) {
    muat = fetch('/api/lisensi/status', { cache: 'no-store' })
      .then(r => (r.ok ? (r.json() as Promise<StatusLisensiKlien>) : statusKosong('tidak-terbaca')))
      .catch(() => { muat = null; return statusKosong('tidak-terbaca'); })
      .then(s => { terakhir = s; setelLisensiKlien(s); return s; });
  }
  return muat;
}

export function useLisensi(): StatusLisensiKlien | undefined {
  const [s, setS] = useState<StatusLisensiKlien | undefined>(terakhir);
  useEffect(() => {
    let hidup = true;
    muatLisensi().then(v => { if (hidup) setS(v); });
    return () => { hidup = false; };
  }, []);
  return s;
}

export function BannerLisensi({ s, admin }: { s: StatusLisensiKlien | undefined; admin: boolean }) {
  if (!WAJIB_LISENSI || !s || s.pemilik) return null;
  if (!s.sah) {
    return (
      <div role="alert" className="mx-3 sm:mx-5 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800">
        <b>Lisensi platform tidak aktif.</b> {s.alasan ? LABEL_ALASAN[s.alasan] : ''}.{' '}
        {admin ? 'Buka Admin Panel → Lisensi untuk memasang atau memperpanjang kunci.' : 'Hubungi admin platform Anda.'}
      </div>
    );
  }
  if (admin && s.sisaHari !== null && (s.demo || s.sisaHari <= HARI_PERINGATAN)) {
    return (
      <div role="status" className="mx-3 sm:mx-5 mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">
        Lisensi {s.demo ? 'DEMO ' : ''}{s.edisi ? NAMA_EDISI[s.edisi] : ''} berakhir dalam <b>{s.sisaHari} hari</b> ({s.kedaluwarsa}). Hubungi penyedia platform untuk perpanjangan.
      </div>
    );
  }
  return null;
}

export function PengalihSetup() {
  useEffect(() => {
    if (!WAJIB_LISENSI) return;
    fetch('/api/setup', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() as Promise<{ perlu?: boolean }> : null))
      .then(j => { if (j?.perlu) window.location.replace('/setup'); })
      .catch(() => {});
  }, []);
  return null;
}
