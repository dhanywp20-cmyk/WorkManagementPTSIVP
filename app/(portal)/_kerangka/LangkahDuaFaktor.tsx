'use client';

import React, { useState } from 'react';
import type { KunciLogin } from '@/lib/merek/kolom-login';
import { DaftarKodeCadangan, InputKode2FA, PanelDaftar2FA } from '@/components/shared/DuaFaktor';

export interface HasilMasuk { user: Record<string, unknown>; db_token?: string | null; cadangan?: string[]; sisa_cadangan?: number }

async function kirim(body: Record<string, unknown>, pesanKoneksi: string): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const res = await fetch('/api/auth/login-2fa', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  } catch { return { ok: false, data: { error: pesanKoneksi } }; }
}

export function LangkahDuaFaktor({ tahap, tantangan, teks, onBerhasil, onBatal }: {
  tahap: 'kode_2fa' | 'daftar_2fa'; tantangan: string; teks: (kunci: KunciLogin) => string;
  onBerhasil: (hasil: HasilMasuk) => void; onBatal: () => void;
}) {
  const [kode, setKode] = useState('');
  const [pakaiCadangan, setPakaiCadangan] = useState(false);
  const [galat, setGalat] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [hasilDaftar, setHasilDaftar] = useState<HasilMasuk | null>(null);

  const kirimKode = async () => {
    const siap = pakaiCadangan ? kode.replace(/[^A-Z0-9]/g, '').length === 8 : kode.length === 6;
    if (!siap || sibuk) return;
    setSibuk(true); setGalat('');
    const r = await kirim({ tantangan, kode }, teks('koneksi2fa'));
    setSibuk(false);
    if (!r.ok || !r.data.user) { setGalat(String(r.data.error || teks('salah2fa'))); setKode(''); return; }
    onBerhasil(r.data as unknown as HasilMasuk);
  };

  if (tahap === 'daftar_2fa') {
    if (hasilDaftar?.cadangan) {
      return <DaftarKodeCadangan kode={hasilDaftar.cadangan} onSelesai={() => onBerhasil(hasilDaftar)} labelSelesai={teks('selesai2fa')} />;
    }
    return (
      <div className="space-y-3">
        <p className="lm-subjudul text-center">{teks('judulAktif2fa')}</p>
        <PanelDaftar2FA
          mintaRahasia={async () => {
            const r = await kirim({ tantangan, aksi: 'mulai' }, teks('koneksi2fa'));
            return r.ok ? (r.data as { rahasia: string; url: string }) : { error: String(r.data.error || teks('gagal2fa')) };
          }}
          kirimKode={async k => {
            const r = await kirim({ tantangan, aksi: 'aktifkan', kode: k }, teks('koneksi2fa'));
            if (!r.ok || !r.data.user) return String(r.data.error || teks('salah2fa'));
            setHasilDaftar(r.data as unknown as HasilMasuk);
            return null;
          }}
          onBatal={onBatal}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="lm-subjudul">{teks(pakaiCadangan ? 'judulCadangan2fa' : 'judulKode2fa')}</p>
      </div>
      <InputKode2FA key={String(pakaiCadangan)} nilai={kode} ubah={setKode} kirim={kirimKode} cadangan={pakaiCadangan} />
      {galat && <div role="alert" className="lm-galat">{galat}</div>}
      <button type="button" onClick={kirimKode} disabled={sibuk}
        className="lm-tombol">
        {teks(sibuk ? 'proses2fa' : 'tombol2fa')}
      </button>
      <p className="lm-catatan">
        <button type="button" onClick={() => { setPakaiCadangan(v => !v); setKode(''); setGalat(''); }} className="lm-tautan">
          {teks(pakaiCadangan ? 'pakaiAplikasi2fa' : 'pakaiCadangan2fa')}
        </button>
        <span aria-hidden="true" className="mx-2">·</span>
        <button type="button" onClick={onBatal} className="lm-tautan">{teks('kembali2fa')}</button>
      </p>
    </div>
  );
}
