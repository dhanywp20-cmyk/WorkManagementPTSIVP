'use client';
import { Keterangan } from '@/components/shared/Keterangan';
import React, { useEffect, useState } from 'react';
import {
  Merek, MEREK_BAWAAN, merek as merekSekarang, muatMerek, simpanMerek,
  unggahBerkasMerek, type JenisBerkasMerek,
} from '@/lib/merek/inti';
import { PratinjauMatte } from './merek-pratinjau';
import { Kepala, Label, KotakLogo, Unggah, Isian, Warna, Pilihan } from './merek-isian';
import { MerekLoginBagian } from './merek-login';
import type { KunciLogin } from '@/lib/merek/kolom-login';
import { InlineSpinner } from '@/components/shared/LoadingScreen';
import { STUDIO } from '@/lib/merek/tema-edisi';

export function MerekSettingInline() {
  const [form, setForm] = useState<Merek>(MEREK_BAWAAN);
  const [menyimpan, setMenyimpan] = useState(false);
  const [mengunggah, setMengunggah] = useState<string | null>(null);
  const [kabar, setKabar] = useState<{ jenis: 'ok' | 'gagal'; teks: string } | null>(null);
  const [siap, setSiap] = useState(false);

  const beritahu = (jenis: 'ok' | 'gagal', teks: string) => {
    setKabar({ jenis, teks });
    setTimeout(() => setKabar(null), 5000);
  };

  useEffect(() => {
    void muatMerek().then(() => { setForm(merekSekarang()); setSiap(true); });
  }, []);

  const ubah = (kunci: keyof Merek, nilai: string) => setForm(f => ({ ...f, [kunci]: nilai }));

  const simpan = async () => {
    setMenyimpan(true);
    const { error } = await simpanMerek(form);
    setMenyimpan(false);
    if (error) beritahu('gagal', 'Gagal menyimpan: ' + error);
    else beritahu('ok', 'Tersimpan. Header, background dashboard & halaman login langsung ikut berubah.');
  };

  const unggah = async (berkas: File, jenis: JenisBerkasMerek, kunci: keyof Merek, penanda: string) => {
    setMengunggah(penanda);
    const { url, error } = await unggahBerkasMerek(berkas, jenis);
    setMengunggah(null);
    if (error || !url) { beritahu('gagal', error ?? 'Unggahan gagal.'); return false; }
    ubah(kunci, url);
    return true;
  };

  const terimaGambarLogin = async (berkas: File, kunci: KunciLogin) => {
    if (await unggah(berkas, 'gambarLogin', kunci, kunci)) beritahu('ok', 'Berhasil diunggah. Lihat pratinjaunya, lalu tekan Simpan.');
  };

  const terimaBerkas = async (berkas: File, jenis: 'logo' | 'latarMatte') => {
    const kunci = ({ logo: 'logoUrl', latarMatte: 'gambarLatarMatte' } as const)[jenis];
    if (!(await unggah(berkas, jenis, kunci, jenis))) return;
    if (jenis === 'latarMatte') ubah('latarMatte', 'gambar');
    beritahu('ok', 'Berhasil diunggah. Lihat pratinjaunya, lalu tekan Simpan.');
  };

  if (!siap) return <InlineSpinner label="Memuat pengaturan…" className="py-10" />;

  const tombolSimpan = (
    <button type="button" onClick={simpan} disabled={menyimpan || mengunggah !== null}
      className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50 hover:opacity-90"
      style={{ background: `linear-gradient(135deg, ${form.warnaUtama}, ${form.warnaUtama2})` }}>
      {menyimpan ? 'Menyimpan…' : 'Simpan'}
    </button>
  );

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
      {kabar && (
        <div className="rounded-xl px-4 py-3 text-sm font-semibold"
          style={kabar.jenis === 'ok'
            ? { background: 'rgba(16,185,129,0.1)', color: '#047857', border: '1px solid rgba(16,185,129,0.35)' }
            : { background: 'rgba(239,68,68,0.1)', color: '#b91c1c', border: '1px solid rgba(239,68,68,0.35)' }}>
          {kabar.teks}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 overflow-hidden">
        <Kepala judul="Dashboard" catatan="Header yang dilihat tim setelah masuk." />

        <div className="px-4 pt-4">
          <Label>Pratinjau</Label>
          <div className="mt-1.5 rounded-xl border border-slate-200 p-3.5 flex items-center gap-3 bg-white">
            <KotakLogo url={form.logoUrl} a={form.warnaUtama} b={form.warnaUtama2} sisi={48} />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-tight truncate">{form.namaPlatform || MEREK_BAWAAN.namaPlatform}</h1>
                <span className="text-slate-400 font-light">|</span>
                <span className="text-sm font-bold tracking-wide whitespace-nowrap" style={{ color: form.warnaAksen }}>{form.namaPortal}</span>
              </div>
              <p className="text-slate-500 text-xs font-medium mt-0.5 truncate">{form.namaPerusahaan}</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <Unggah label="Logo" jenis="logo" nilai={form.logoUrl} sedang={mengunggah === 'logo'}
            keterangan="PNG atau SVG dengan latar transparan, maks 2MB. Sengaja tidak dikompres supaya bagian transparannya tidak berubah jadi kotak putih."
            onBerkas={f => terimaBerkas(f, 'logo')} onHapus={() => ubah('logoUrl', '')} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Isian label="Nama Platform" nilai={form.namaPlatform} bawaan={MEREK_BAWAAN.namaPlatform} onChange={v => ubah('namaPlatform', v)} />
            <Isian label="Kredit Pembuat" nilai={form.kredit} bawaan={MEREK_BAWAAN.kredit} onChange={v => ubah('kredit', v)} />
            <Isian label="Kontak Bantuan" nilai={form.kontakDukungan} bawaan="email / no. WA — kosongkan bila tidak dipakai" onChange={v => ubah('kontakDukungan', v)} />
            <Isian label="Nama Platform (layar sempit)" nilai={form.namaPlatformSingkat} bawaan={MEREK_BAWAAN.namaPlatformSingkat} onChange={v => ubah('namaPlatformSingkat', v)} />
            <Isian label="Nama Portal" nilai={form.namaPortal} bawaan={MEREK_BAWAAN.namaPortal} onChange={v => ubah('namaPortal', v)} />
            <Isian label="Nama Perusahaan" nilai={form.namaPerusahaan} bawaan={MEREK_BAWAAN.namaPerusahaan} onChange={v => ubah('namaPerusahaan', v)} />
            <Isian label="Nama Penyetuju Dokumen" nilai={form.penyetujuDokumen} bawaan={MEREK_BAWAAN.penyetujuDokumen || 'mis. nama manajer teknik'} onChange={v => ubah('penyetujuDokumen', v)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Warna label="Warna Utama" nilai={form.warnaUtama} onChange={v => ubah('warnaUtama', v)} />
            <Warna label="Warna Utama 2" nilai={form.warnaUtama2} onChange={v => ubah('warnaUtama2', v)} />
            <Warna label="Warna Aksen (nama portal)" nilai={form.warnaAksen} onChange={v => ubah('warnaAksen', v)} />
            <Warna label="Warna Tema (menu aktif, kartu & grafik)" nilai={form.warnaTema} onChange={v => ubah('warnaTema', v)} />
          </div>

          <Pilihan label="Sidebar saat pertama masuk" nilai={form.sidebarCiut || 'ya'} onChange={v => ubah('sidebarCiut', v)}
            opsi={[['ya', 'Diciutkan (ikon saja)'], ['tidak', 'Lebar (dengan nama menu)']]}
            keterangan="Berlaku untuk semua pengguna setiap kali masuk. Pengguna tetap bisa melebarkan / menciutkan sendiri." />
        </div>
      </section>

      {STUDIO && <BagianTampilanStudio form={form} ubah={ubah} />}

      {!STUDIO && <section className="rounded-2xl border border-slate-200 overflow-hidden">
        <Kepala judul="Tampilan Dark & Matte" catatan="Dua gaya dashboard. HP bawaan Matte; pengguna bisa pindah lewat tombol Dark / Matte di sidebar (desktop) atau nav bawah (HP)." />

        <div className="p-4 space-y-4">
          <Pilihan label="Tampilan bawaan desktop" nilai={form.gayaBawaan === 'matte' ? 'matte' : 'glass'} onChange={v => ubah('gayaBawaan', v)}
            opsi={[['glass', 'Dark'], ['matte', 'Matte']]}
            keterangan="Dipakai pengguna desktop yang belum pernah memilih sendiri. Pilihan pengguna di sidebar tetap diutamakan." />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">Dark</h4>
                <span className="text-[11px] font-semibold text-slate-500">mode gelap · aksen Warna Tema</span>
              </div>
              <div className="h-24 rounded-lg border border-slate-200 overflow-hidden flex" aria-hidden="true" style={{ background: '#0d1117' }}>
                <div className="w-1/4 m-1.5 mr-0 rounded-md" style={{ background: '#11161d', border: '1px solid #262d38' }} />
                <div className="flex-1 m-1.5 rounded-md p-2 flex flex-col gap-1.5" style={{ background: '#0f141b', border: '1px solid #262d38' }}>
                  <div className="h-2 w-1/3 rounded-sm" style={{ background: '#2a313c' }} />
                  <div className="flex-1 rounded-md" style={{ background: '#161b22', border: '1px solid #262d38' }}>
                    <div className="h-1.5 w-1/2 m-2 rounded-sm" style={{ background: form.warnaTema || '#2563eb' }} />
                  </div>
                </div>
              </div>
              <p className="text-[12px] text-slate-500 leading-relaxed">
                Palet gelap tetap supaya teks & grafik selalu terbaca; tidak memakai gambar latar. Warna aksen mengikuti
                Warna Tema di atas. Aktif setelah pengguna masuk; halaman login tetap terang.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">Matte</h4>
                <span className="text-[11px] font-semibold text-slate-500">bingkai gelap · panel putih</span>
              </div>
              <PratinjauMatte form={form} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Warna label="Warna aksen Matte" nilai={form.warnaMatte} onChange={v => ubah('warnaMatte', v)} />
                <Warna label="Warna bingkai gelap" nilai={form.warnaBingkaiMatte} onChange={v => ubah('warnaBingkaiMatte', v)} />
              </div>
              <Pilihan label="Latar Matte" nilai={form.latarMatte === 'gambar' ? 'gambar' : 'gradasi'} onChange={v => ubah('latarMatte', v)}
                opsi={[['gradasi', 'Gradasi warna bingkai (disarankan)'], ['gambar', 'Gambar di bawah']]}
                keterangan="Bila memakai gambar, foto ditutup lapisan warna bingkai supaya menu & teks putih tetap terbaca." />
              <Unggah label="Gambar latar Matte" jenis="latarMatte" nilai={form.gambarLatarMatte} sedang={mengunggah === 'latarMatte'}
                labelHapus="Hapus gambar"
                keterangan="Foto latar bingkai gaya Matte. Setelah diunggah, Latar Matte otomatis pindah ke 'Gambar di bawah'. Maks 8MB, dikecilkan otomatis ke 2400px."
                onBerkas={f => terimaBerkas(f, 'latarMatte')}
                onHapus={() => { ubah('gambarLatarMatte', MEREK_BAWAAN.gambarLatarMatte); ubah('latarMatte', 'gradasi'); }} />
            </div>
          </div>
        </div>
      </section>}

      <MerekLoginBagian form={form} ubah={ubah} mengunggah={mengunggah} setForm={setForm} onBerkas={terimaGambarLogin} />

      <div className="flex flex-wrap gap-2 justify-end items-center">
        <p className="text-[11px] text-slate-500 mr-auto">Dikosongkan = kembali ke nilai bawaan.</p>
        <button type="button" onClick={() => setForm(MEREK_BAWAAN)}
          className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 border border-slate-200 hover:bg-slate-50 transition-all">
          Kembalikan semua ke bawaan
        </button>
        {tombolSimpan}
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Tersimpan di database, bukan di kode - berlaku untuk semua orang tanpa deploy ulang.
        Halaman yang sedang terbuka di perangkat lain ikut berubah setelah dimuat ulang.
      </p>
    </div>
  );
}

function BagianTampilanStudio({ form, ubah }: { form: Merek; ubah: (k: keyof Merek, v: string) => void }) {
  const aksen = form.warnaTema || MEREK_BAWAAN.warnaTema;
  const contoh = (gelap: boolean) => {
    const [kanvas, sisi, kartu, garis, isi] = gelap
      ? ['#0b0e0d', '#0f1412', '#131917', '#222b27', '#232c28']
      : ['#f5f7f6', '#ffffff', '#ffffff', '#e3e8e5', '#e9eeeb'];
    return (
      <div className="h-24 rounded-lg overflow-hidden flex" aria-hidden="true" style={{ background: kanvas, border: `1px solid ${garis}` }}>
        <div className="w-1/4 p-1.5 flex flex-col gap-1" style={{ background: sisi, borderRight: `1px solid ${garis}` }}>
          <div className="h-2 w-2/3 rounded-sm" style={{ background: isi }} />
          <div className="h-2.5 rounded-sm" style={{ background: `color-mix(in srgb, ${aksen} 16%, ${sisi})` }} />
          <div className="h-2 w-4/5 rounded-sm" style={{ background: isi }} />
          <div className="h-2 w-3/5 rounded-sm" style={{ background: isi }} />
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-4" style={{ background: sisi, borderBottom: `1px solid ${garis}` }} />
          <div className="flex-1 p-1.5 grid grid-cols-3 gap-1.5">
            <div className="rounded" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${aksen} 55%, #04251d), #04251d)` }} />
            <div className="rounded" style={{ background: kartu, border: `1px solid ${garis}` }} />
            <div className="rounded" style={{ background: kartu, border: `1px solid ${garis}` }} />
          </div>
        </div>
      </div>
    );
  };
  return (
    <section className="rounded-2xl border border-slate-200 overflow-hidden">
      <Kepala judul="Tampilan Terang & Gelap" catatan="Dua gaya dashboard template Studio. Pengguna bisa pindah lewat tombol Terang / Gelap di sidebar (desktop) atau nav bawah (HP)." />
      <div className="p-4 space-y-4">
        <Pilihan label="Tampilan bawaan desktop" nilai={form.gayaBawaan === 'glass' ? 'glass' : 'matte'} onChange={v => ubah('gayaBawaan', v)}
          opsi={[['matte', 'Terang'], ['glass', 'Gelap']]}
          keterangan="Dipakai pengguna desktop yang belum pernah memilih sendiri. HP selalu mulai Terang. Pilihan pengguna tetap diutamakan." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-800">Terang</h4>
            {contoh(false)}
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-800">Gelap</h4>
            {contoh(true)}
          </div>
        </div>
        <p className="text-[12px] text-slate-500 leading-relaxed">Aksen kedua gaya (menu aktif, tombol, kartu sorotan) mengikuti Warna Tema di atas.</p>
      </div>
    </section>
  );
}
