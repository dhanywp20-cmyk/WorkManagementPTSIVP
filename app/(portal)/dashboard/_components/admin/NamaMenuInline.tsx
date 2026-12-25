'use client';
import { useEffect, useState } from 'react';
import { Keterangan } from '@/components/ui/Keterangan';
import { Ikon } from '@/components/ui/Ikon';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { ConfirmDialog, type ConfirmState } from '@/components';
import { DAFTAR_MENU } from '@/app/(portal)/_kerangka/DaftarMenu';
import { muatMerek, namaMenu, simpanNamaMenu } from '@/lib/merek/inti';
import { BATAS_DESKRIPSI_MENU, BATAS_JUDUL_MENU, type NamaMenu, rapikanNamaMenu } from '@/lib/merek/nama-menu';
import { modulBoleh } from '@/lib/lisensi/klien';
import { Kepala, Label } from '../merek/IsianMerek';

const KOTAK = 'mt-1 @3xl:mt-0 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-hidden focus:border-slate-400 focus:ring-2 focus:ring-slate-200 bg-white';

export function NamaMenuInline() {
  const [form, setForm] = useState<NamaMenu>({});
  const [awal, setAwal] = useState('{}');
  const [siap, setSiap] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [kabar, setKabar] = useState<{ ok: boolean; teks: string } | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);

  useEffect(() => {
    void muatMerek().then(() => { const n = namaMenu(); setForm(n); setAwal(JSON.stringify(n)); setSiap(true); });
  }, []);

  const daftar = DAFTAR_MENU.filter(m => modulBoleh(m.key));
  const ubah = (kunci: string, kolom: 'judul' | 'deskripsi', nilai: string) =>
    setForm(f => ({ ...f, [kunci]: { ...f[kunci], [kolom]: nilai } }));
  const kembalikan = (kunci: string) => setForm(f => { const n = { ...f }; delete n[kunci]; return n; });
  const berubah = JSON.stringify(rapikanNamaMenu(form)) !== awal;
  const jumlahKustom = Object.keys(rapikanNamaMenu(form)).length;

  const simpan = async (isi: NamaMenu) => {
    setMenyimpan(true);
    const { error } = await simpanNamaMenu(isi);
    setMenyimpan(false);
    if (error) { setKabar({ ok: false, teks: `Gagal menyimpan: ${error}` }); return; }
    const bersih = rapikanNamaMenu(isi);
    setForm(bersih); setAwal(JSON.stringify(bersih));
    setKabar({ ok: true, teks: 'Tersimpan. Sidebar, kartu dashboard & judul halaman langsung memakai nama baru.' });
    setTimeout(() => setKabar(null), 5000);
  };

  if (!siap) return <InlineSpinner label="Memuat nama menu…" className="py-10" />;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-4">
      {kabar && (
        <div role="status" className={`rounded-xl px-4 py-3 text-sm font-semibold border ${kabar.ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {kabar.teks}
        </div>
      )}
      <section className="rounded-2xl border border-slate-200 overflow-hidden">
        <Kepala judul="Nama Menu" catatan="Ganti nama & keterangan menu sesuai istilah di perusahaan Anda. Kosongkan kolom untuk memakai nama bawaan." />
        <div className="px-4 py-2.5 flex items-center gap-2 text-xs text-slate-500 border-b border-slate-100">
          <span>{jumlahKustom ? `${jumlahKustom} menu memakai nama sendiri` : 'Semua menu memakai nama bawaan'}</span>
          <Keterangan>
            Nama baru dipakai di sidebar, kartu menu di dashboard, judul halaman modul, layar memuat, pencarian izin menu di form akun & profil.
            Isi data, laporan Excel & riwayat tidak berubah. Berlaku untuk semua pengguna tanpa deploy ulang.
          </Keterangan>
        </div>
        <div className="@container">
        <div aria-hidden className="hidden @3xl:grid @3xl:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_minmax(0,1.4fr)_6.5rem] gap-3 px-4 pt-3 pb-1"><Label>Menu</Label><Label>Nama menu</Label><Label>Keterangan</Label><span /></div>
        <ul className="divide-y divide-slate-100">
          {daftar.map(m => {
            const g = form[m.key] ?? {};
            const kustom = !!(g.judul?.trim() || g.deskripsi?.trim());
            return (
              <li key={m.key} className="p-4 grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_minmax(0,1.4fr)_6.5rem] gap-3 @3xl:items-center">
                <div className="flex items-center gap-2.5 min-w-0 @lg:col-span-2 @3xl:col-span-1 @3xl:self-center">
                  <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ background: 'var(--merek-utama-tembus)', color: 'var(--merek-utama)' }}>
                    <Ikon nama={m.icon} ukuran={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{m.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">{kustom ? 'Nama sendiri' : 'Nama bawaan'}</p>
                  </div>
                </div>
                <label className="block">
                  <span className="@3xl:sr-only"><Label>Nama menu</Label></span>
                  <input value={g.judul ?? ''} maxLength={BATAS_JUDUL_MENU} placeholder={m.title} aria-label={`Nama baru untuk ${m.title}`}
                    onChange={e => ubah(m.key, 'judul', e.target.value)} className={KOTAK} />
                </label>
                <label className="block">
                  <span className="@3xl:sr-only"><Label>Keterangan</Label></span>
                  <input value={g.deskripsi ?? ''} maxLength={BATAS_DESKRIPSI_MENU} placeholder={m.description} aria-label={`Keterangan baru untuk ${m.title}`}
                    onChange={e => ubah(m.key, 'deskripsi', e.target.value)} className={KOTAK} />
                </label>
                <button type="button" onClick={() => kembalikan(m.key)} disabled={!kustom}
                  className="justify-self-start @lg:col-span-2 @3xl:col-span-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 bg-white hover:bg-slate-50 disabled:hidden @3xl:disabled:block @3xl:disabled:invisible">
                  Kembalikan
                </button>
              </li>
            );
          })}
        </ul>
        </div>
      </section>
      <div className="sticky bottom-0 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur-sm border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
        {jumlahKustom > 0 && (
          <button type="button" disabled={menyimpan}
            onClick={() => setKonfirmasi({
              message: 'Kembalikan semua menu ke nama bawaan?',
              description: 'Nama & keterangan custom semua menu dihapus untuk semua pengguna.',
              confirmLabel: 'Kembalikan semua',
              onConfirm: () => { void simpan({}); },
            })}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50">
            Kembalikan semua
          </button>
        )}
        <button type="button" onClick={() => void simpan(form)} disabled={menyimpan || !berubah}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 hover:opacity-90"
          style={{ background: 'var(--merek-utama)' }}>
          {menyimpan ? 'Menyimpan…' : berubah ? 'Simpan' : 'Tersimpan'}
        </button>
      </div>
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
    </div>
  );
}
