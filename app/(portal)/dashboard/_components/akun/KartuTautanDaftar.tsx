'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import type { Pengaturan } from './kode-acara';

interface KartuTautanDaftarProps {
  awal: Pengaturan | null;
  gambarQr: string | null;
  linkDaftar: string;
  salinLink: () => Promise<void>;
  disalin: boolean;
  berubah: boolean | null;
}

export function KartuTautanDaftar({ awal, gambarQr, linkDaftar, salinLink, disalin, berubah }: KartuTautanDaftarProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <label className="block text-xs font-bold mb-1.5 text-slate-600 tracking-widest uppercase">
        Link &amp; QR Code Pendaftaran
      </label>
      {!awal?.kode?.trim() ? (
        <p className="text-sm text-slate-500">Isi dan simpan Kode Acara terlebih dahulu untuk membuat link pendaftarannya.</p>
      ) : (
        <div className="flex flex-col sm:flex-row items-start gap-4">
          {gambarQr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={gambarQr} alt="QR Code pendaftaran" width={128} height={128}
              className="w-32 h-32 rounded-lg border border-slate-200 shrink-0" />
          ) : (
            <div className="w-32 h-32 rounded-lg border border-slate-200 flex items-center justify-center text-[11px] text-slate-500 shrink-0">
              Membuat QR…
            </div>
          )}
          <div className="flex-1 min-w-0 w-full space-y-2">
            <p className="text-xs text-slate-500 leading-relaxed">
              Cetak atau tampilkan QR ini di acara. Yang memindai dibawa ke halaman Masuk - cocok untuk
              peserta yang sudah pernah daftar. Yang belum punya akun tinggal klik Daftar sendiri, Kode
              Acara sudah terisi otomatis di situ.
            </p>
            <div className="flex flex-col formulir:flex-row gap-2">
              <input readOnly value={linkDaftar} onFocus={e => e.target.select()}
                aria-label="Link pendaftaran"
                className="flex-1 min-w-0 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-600 bg-slate-50" />
              <div className="flex gap-2">
                <button type="button" onClick={salinLink}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap">
                  {disalin ? '✓ Disalin' : '📋 Salin'}
                </button>
                {gambarQr && (
                  <a href={gambarQr} download={`qr-daftar-${awal.kode.trim()}.png`}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap">
                    <IkonTeks nama="⬇" />Unduh QR
                  </a>
                )}
              </div>
            </div>
            {berubah && (
              <p className="text-[11px] text-amber-700 font-semibold">
                Link/QR ini memakai kode yang sudah TERSIMPAN, bukan perubahan di atas yang belum disimpan.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
