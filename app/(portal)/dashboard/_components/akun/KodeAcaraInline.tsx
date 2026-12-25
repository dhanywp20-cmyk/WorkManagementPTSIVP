'use client';

import { ConfirmDialog } from '@/components';
import { DaftarAkunEvent } from './DaftarAkunEvent';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { KartuTautanDaftar } from './KartuTautanDaftar';
import { IsianKodeAcara } from './IsianKodeAcara';
import { useKodeAcara } from './useKodeAcara';

export function KodeAcaraInline() {

  const {
    form, setForm, awal, muat, simpan, pesan, lihatKode, setLihatKode, confirmState, setConfirmState, menghapus,
    gambarQr, disalin, ambil, berubah, linkDaftar, salinLink, kirim, handleDeleteAkun,
  } = useKodeAcara();

  if (muat) return <InlineSpinner label="Memuat pengaturan…" className="py-10" />;
  if (!form) {
    return (
      <div className="p-6">
        <div className="px-4 py-3 rounded-xl text-sm font-medium text-red-700 bg-red-50 border border-red-200">
          {pesan?.teks ?? 'Pengaturan tidak bisa dimuat.'}
        </div>
      </div>
    );
  }

  const daftar = form.daftarAkun ?? [];

  return (
    <div className="p-4 sm:p-6">
      {pesan && (
        <div className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium border ${
          pesan.tipe === 'ok'
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : 'text-red-700 bg-red-50 border-red-200'
        }`}>
          {pesan.teks}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        <div className="space-y-5">

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-900 mb-1">Apa yang dilakukan kode ini</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Siapa pun yang memegang kode ini bisa mendaftar dan <strong>langsung aktif tanpa persetujuan admin</strong>.
              Divisi dan jabatan tetap diisi sendiri oleh pendaftar seperti biasa. Matikan lagi setelah acara selesai,
              atau isi tanggal berlakunya supaya ia menutup sendiri.
            </p>
          </div>

          {form.dariEnv && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-xs text-sky-900 leading-relaxed">
                <strong>Nilai ini masih dibaca dari variabel lingkungan Vercel</strong> (REGISTER_BYPASS_*), karena belum
                pernah disimpan dari layar ini. Begitu Anda menekan Simpan, yang dipakai adalah nilai di sini dan
                variabel lingkungannya tidak lagi berpengaruh. Anda boleh menghapusnya dari Vercel setelah itu.
              </p>
            </div>
          )}

          <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white cursor-pointer">
            <input
              id="kode-acara-aktif"
              type="checkbox"
              checked={form.aktif}
              onChange={e => setForm({ ...form, aktif: e.target.checked })}
              className="w-5 h-5 mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-400 shrink-0"
            />
            <span>
              <span className="block text-sm font-bold text-slate-800">Aktifkan pendaftaran lewat Kode Acara</span>
              <span className="block text-xs text-slate-500 mt-0.5">
                {form.aktif
                  ? 'Menyala. Pendaftar yang memasukkan kode di bawah langsung bisa login.'
                  : 'Mati. Semua pendaftar menunggu persetujuan admin seperti biasa.'}
              </span>
            </span>
          </label>

          <IsianKodeAcara lihatKode={lihatKode} form={form} setForm={setForm} setLihatKode={setLihatKode} />

          <KartuTautanDaftar
            awal={awal} gambarQr={gambarQr} linkDaftar={linkDaftar} salinLink={salinLink} disalin={disalin}
            berubah={berubah}
          />

          <div className="flex flex-col formulir:flex-row gap-2 formulir:items-center">
            <button
              type="button"
              onClick={kirim}
              disabled={!berubah || simpan}
              className="px-5 py-3 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700"
            >
              {simpan ? 'Menyimpan…' : 'Simpan Pengaturan'}
            </button>
            {berubah && !simpan && (
              <span className="text-xs text-amber-700 font-semibold">Ada perubahan yang belum disimpan.</span>
            )}
          </div>
        </div>

        <DaftarAkunEvent daftar={daftar} ambil={ambil} muat={muat} handleDeleteAkun={handleDeleteAkun} menghapus={menghapus} />
      </div>

      <ConfirmDialog state={confirmState} onCancel={() => setConfirmState(null)} />
    </div>
  );
}
