'use client';
import { Keterangan } from '@/components/shared/Keterangan';
import React, { useEffect, useRef, useState } from 'react';
import {
  Merek, MEREK_BAWAAN, merek as merekSekarang, muatMerek, simpanMerek,
  unggahBerkasMerek, angkaTembus, gradasiPanelLogin, varLogin, daftarTeks, type JenisBerkasMerek,
} from '@/lib/merek/inti';
import { PratinjauMatte } from './merek-pratinjau';
import { InlineSpinner } from '@/components/shared/LoadingScreen';

export function MerekSettingInline() {
  const [form, setForm] = useState<Merek>(MEREK_BAWAAN);
  const [menyimpan, setMenyimpan] = useState(false);
  const [mengunggah, setMengunggah] = useState<JenisBerkasMerek | null>(null);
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

  const terimaBerkas = async (berkas: File, jenis: JenisBerkasMerek) => {
    setMengunggah(jenis);
    const { url, error } = await unggahBerkasMerek(berkas, jenis);
    setMengunggah(null);
    if (error || !url) { beritahu('gagal', error ?? 'Unggahan gagal.'); return; }
    const kunci = ({ logo: 'logoUrl', latar: 'gambarLatar', latarDasbor: 'gambarLatarDasbor', latarMatte: 'gambarLatarMatte' } as const)[jenis];
    ubah(kunci, url);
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

      <section className="rounded-2xl border border-slate-200 overflow-hidden">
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
      </section>

      <section className="rounded-2xl border border-slate-200 overflow-hidden">
        <Kepala judul="Halaman Login" catatan="Dilihat semua orang, termasuk yang belum punya akun. Semua teks & warna di bawah tampil langsung di halaman login." />

        <div className="px-4 pt-4">
          <Label>Pratinjau</Label>
          <div className="mt-1.5 rounded-xl overflow-hidden border border-slate-200 flex h-56 bg-cover bg-center"
            style={{ ...varLogin(form), backgroundColor: form.warnaLogin, backgroundImage: `url(${form.gambarLatar})` } as React.CSSProperties}>
            <div className="w-[56%] p-4 flex flex-col justify-between text-white" style={{ background: gradasiPanelLogin(form) }}>
              <div className="flex items-center gap-2">
                <KotakLogo url={form.logoUrl} tembus sisi={26} />
                <span className="text-[11px] font-bold truncate">{form.namaPlatform}</span>
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--lm-biru, #93c5fd)' }}>{form.judulLogin}</p>
                <p className="text-sm font-black leading-tight mt-1">{form.judulBesarLogin}</p>
                <p className="text-sm font-black leading-tight" style={{ color: `color-mix(in srgb, ${form.warnaLogin2} 45%, #fff)` }}>{form.judulBesarLogin2}</p>
                <p className="text-white/75 text-[10px] mt-1 line-clamp-2">{form.subjudulLogin}</p>
              </div>
              <div className="flex gap-1">
                {daftarTeks(form.alurLogin).map((l, i) => (
                  <span key={l} className="flex-1 min-w-0 text-center text-[9px] font-semibold truncate">
                    <span className="mx-auto mb-0.5 grid place-items-center w-4 h-4 rounded-full text-[8px]" style={{ background: i === 0 ? form.warnaLogin2 : 'rgba(255,255,255,.12)' }}>{i + 1}</span>{l}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-3" style={{ background: 'linear-gradient(180deg,#f7f9fd,#eaf0f9)' }}>
              <div className="w-full bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="px-2.5 py-1.5 text-[9px] font-semibold text-white/85 truncate" style={{ background: form.warnaLogin }}>{form.kepalaKartuLogin}</div>
                <div className="p-2.5">
                  <p className="text-sm font-bold text-slate-800 truncate">{form.judulKartuLogin}</p>
                  <p className="text-[10px] text-slate-500 truncate">{form.subjudulKartuLogin}</p>
                  <div className="h-4 rounded-md bg-slate-100 mt-2" />
                  <div className="h-4 rounded-md bg-slate-100 mt-1.5" />
                  <div className="h-6 rounded-lg mt-2 flex items-center justify-center text-white text-[10px] font-bold truncate px-2"
                    style={{ background: form.warnaLogin2 }}>
                    {form.tombolLogin}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-5">
          <Unggah label="Gambar Latar" jenis="latar" nilai={form.gambarLatar} sedang={mengunggah === 'latar'}
            keterangan="Foto lanskap (mis. foto gedung), maks 8MB. Dikecilkan otomatis ke 2400px sebelum diunggah supaya halaman login tetap ringan dibuka dari HP."
            onBerkas={f => terimaBerkas(f, 'latar')} onHapus={() => ubah('gambarLatar', MEREK_BAWAAN.gambarLatar)} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Warna label="Warna dasar login (tirai foto & latar)" nilai={form.warnaLogin} onChange={v => ubah('warnaLogin', v)} />
            <Warna label="Warna aksen login (judul, alur, tombol)" nilai={form.warnaLogin2} onChange={v => ubah('warnaLogin2', v)} />
            <Geser label="Kepekatan tirai di atas foto" nilai={form.tembusLogin} bawaan={0.82}
              catatan="Makin kecil, foto gedungnya makin terlihat. Makin besar, tulisan putih makin mudah dibaca."
              onChange={v => ubah('tembusLogin', v)} />
          </div>

          <SubJudul>Panel kiri</SubJudul>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Isian label="Label kecil di atas judul" nilai={form.judulLogin} bawaan={MEREK_BAWAAN.judulLogin} onChange={v => ubah('judulLogin', v)} />
            <Isian label="Judul tabel alur" nilai={form.judulAlurLogin} bawaan={MEREK_BAWAAN.judulAlurLogin} onChange={v => ubah('judulAlurLogin', v)} />
            <Isian label="Judul besar — baris 1" nilai={form.judulBesarLogin} bawaan={MEREK_BAWAAN.judulBesarLogin} onChange={v => ubah('judulBesarLogin', v)} />
            <Isian label="Judul besar — baris 2 (warna aksen)" nilai={form.judulBesarLogin2} bawaan={MEREK_BAWAAN.judulBesarLogin2} onChange={v => ubah('judulBesarLogin2', v)} />
          </div>
          <Isian label="Kalimat di bawah judul" nilai={form.subjudulLogin} bawaan={MEREK_BAWAAN.subjudulLogin} onChange={v => ubah('subjudulLogin', v)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Area label="Langkah alur kerja" nilai={form.alurLogin} bawaan={MEREK_BAWAAN.alurLogin} baris={4}
              catatan="Satu langkah per baris. Isi tanda - saja untuk menyembunyikan tabel alur." onChange={v => ubah('alurLogin', v)} />
            <Area label="Kartu modul" nilai={form.modulLogin} bawaan={MEREK_BAWAAN.modulLogin} baris={4}
              catatan="Satu modul per baris: ikon | Judul | Keterangan. Ikon berupa emoji (mis. 🗓️ 🎫 🏗️ 🧮), boleh dikosongkan. Isi tanda - saja untuk menyembunyikan."
              onChange={v => ubah('modulLogin', v)} />
            <Isian label="Label modul lain" nilai={form.labelModulLainLogin} bawaan={MEREK_BAWAAN.labelModulLainLogin} onChange={v => ubah('labelModulLainLogin', v)} />
            <Isian label="Modul lain (pisahkan dengan koma)" nilai={form.modulLainLogin} bawaan={MEREK_BAWAAN.modulLainLogin} onChange={v => ubah('modulLainLogin', v)} />
          </div>

          <SubJudul>Kartu login</SubJudul>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Isian label="Teks strip atas kartu" nilai={form.kepalaKartuLogin} bawaan={MEREK_BAWAAN.kepalaKartuLogin} onChange={v => ubah('kepalaKartuLogin', v)} />
            <Isian label="Judul kartu (kata terakhir berwarna aksen)" nilai={form.judulKartuLogin} bawaan={MEREK_BAWAAN.judulKartuLogin} onChange={v => ubah('judulKartuLogin', v)} />
            <Isian label="Kalimat di bawah judul kartu" nilai={form.subjudulKartuLogin} bawaan={MEREK_BAWAAN.subjudulKartuLogin} onChange={v => ubah('subjudulKartuLogin', v)} />
            <Isian label="Tulisan tombol masuk" nilai={form.tombolLogin} bawaan={MEREK_BAWAAN.tombolLogin} onChange={v => ubah('tombolLogin', v)} />
          </div>

          <SubJudul>Sapaan sesudah berhasil masuk</SubJudul>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Isian label="Salam sesuai waktu (pagi | siang | sore | malam)" nilai={form.salamWaktuLogin} bawaan={MEREK_BAWAAN.salamWaktuLogin} onChange={v => ubah('salamWaktuLogin', v)} />
            <Isian label="Sapaan — {nama} diganti nama depan" nilai={form.sapaanLogin} bawaan={MEREK_BAWAAN.sapaanLogin} onChange={v => ubah('sapaanLogin', v)} />
            <Isian label="Kalimat di bawah sapaan" nilai={form.subSapaanLogin} bawaan={MEREK_BAWAAN.subSapaanLogin} onChange={v => ubah('subSapaanLogin', v)} />
          </div>
        </div>
      </section>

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

function Kepala({ judul, catatan }: { judul: string; catatan: string }) {
  return (
    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
      <h3 className="font-bold text-slate-800 text-sm">{judul}</h3>
      <p className="text-slate-500 text-xs mt-0.5">{catatan}</p>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="block text-[11px] font-bold tracking-widest uppercase text-slate-500">{children}</span>;
}

function KotakLogo({ url, a, b, tembus, sisi }: { url: string; a?: string; b?: string; tembus?: boolean; sisi: number }) {
  return (
    <div className="rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
      style={{ width: sisi, height: sisi,
        background: url ? (tembus ? 'rgba(255,255,255,0.92)' : '#ffffff')
                        : (tembus ? 'rgba(255,255,255,0.15)' : `linear-gradient(135deg, ${a}, ${b})`),
        border: url && !tembus ? '1px solid rgba(15,23,42,0.08)' : undefined }}>
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="" className="w-full h-full object-contain p-[11%]" />
        : <svg aria-hidden="true" className="text-white" style={{ width: sisi * 0.52, height: sisi * 0.52 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
    </div>
  );
}

function Unggah({ label, jenis, nilai, sedang, keterangan, labelHapus = 'Kembalikan ke bawaan', onBerkas, onHapus }: {
  label: string; jenis: JenisBerkasMerek; nilai: string; sedang: boolean;
  keterangan: string; labelHapus?: string; onBerkas: (f: File) => void; onHapus: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const bawaan = (jenis === 'latar' && nilai === MEREK_BAWAAN.gambarLatar)
    || (jenis === 'latarDasbor' && nilai === MEREK_BAWAAN.gambarLatarDasbor)
    || (jenis === 'latarMatte' && nilai === MEREK_BAWAAN.gambarLatarMatte);
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 flex items-center gap-3">
        <div className={`rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 ${jenis === 'logo' ? 'w-14 h-14' : 'w-24 h-14'}`}>
          {nilai
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={nilai} alt="" className="w-full h-full object-contain" />
            : <span className="text-[11px] text-slate-500 font-bold">kosong</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/*" className="hidden" aria-label={`Unggah ${label}`}
            onChange={e => { const f = e.target.files?.[0]; if (f) onBerkas(f); e.target.value = ''; }} />
          <button type="button" onClick={() => input.current?.click()} disabled={sedang}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50">
            {sedang ? 'Mengunggah…' : nilai && !bawaan ? 'Ganti berkas' : 'Pilih berkas'}
          </button>
          {nilai && !bawaan && (
            <button type="button" onClick={onHapus} disabled={sedang}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 transition-all disabled:opacity-50">
              {labelHapus}
            </button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">{keterangan}</p>
    </div>
  );
}

function Isian({ label, nilai, bawaan, onChange }: {
  label: string; nilai: string; bawaan: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input value={nilai} onChange={e => onChange(e.target.value)} placeholder={bawaan}
        className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-hidden focus:border-slate-400 bg-white" />
    </div>
  );
}

function SubJudul({ children }: { children: React.ReactNode }) {
  return <h4 className="text-xs font-bold text-slate-700 pt-1 border-t border-slate-100">{children}</h4>;
}

function Area({ label, nilai, bawaan, baris, catatan, onChange }: {
  label: string; nilai: string; bawaan: string; baris: number; catatan: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea value={nilai} onChange={e => onChange(e.target.value)} placeholder={bawaan} rows={baris} aria-label={label}
        className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-hidden focus:border-slate-400 bg-white resize-y" />
      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{catatan}</p>
    </div>
  );
}

function Warna({ label, nilai, onChange }: { label: string; nilai: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 flex gap-2">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(nilai) ? nilai : '#000000'}
          onChange={e => onChange(e.target.value)} aria-label={label}
          className="w-11 h-10 rounded-xl border border-slate-200 bg-white p-1 cursor-pointer shrink-0" />
        <input value={nilai} onChange={e => onChange(e.target.value)} placeholder="#e11d48"
          className="flex-1 min-w-0 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono outline-hidden focus:border-slate-400 bg-white" />
      </div>
    </div>
  );
}

function Geser({ label, nilai, bawaan, catatan, onChange }: {
  label: string; nilai: string; bawaan: number; catatan: string; onChange: (v: string) => void;
}) {
  const angka = angkaTembus(nilai, bawaan);
  return (
    <div>
      <Label>{label} <span className="text-slate-500 font-mono">{angka.toFixed(2)}</span></Label>
      <input type="range" min={0} max={1} step={0.02} value={angka} aria-label={label}
        onChange={e => onChange(e.target.value)}
        className="mt-2.5 w-full accent-slate-700 cursor-pointer" />
      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{catatan}</p>
    </div>
  );
}

function Pilihan({ label, nilai, opsi, keterangan, onChange }: {
  label: string; nilai: string; opsi: readonly (readonly [string, string])[]; keterangan?: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="block text-[11px] font-bold text-slate-600 mb-1">{label}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {opsi.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={nilai === v} onClick={() => onChange(v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${nilai === v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}>
            {l}
          </button>
        ))}
      </div>
      {keterangan && <Keterangan className="ml-1">{keterangan}</Keterangan>}
    </div>
  );
}
