'use client';
import { Grid3x3, Layers3 } from 'lucide-react';
import { DISPLAY, labelLangkah, LANGKAH_SNAP, nirkabel, SUDUT_SNAP } from '../../inti';
import { GarisMenu, JudulMenu, Menu, Sakelar } from '../../../bersama/MenuBilah';
import type { AlatDesain } from './daftar-alat';
import { alatAvBoleh } from '@/lib/lisensi/klien';

interface Centang { v: boolean; s: (v: boolean) => void; l: string; j?: string }

function Pilihan<T extends number>({ nilai, opsi, label, onPilih }: { nilai: T | null; opsi: readonly T[]; label: (v: T) => string; onPilih: (v: T) => void }) {
  return (
    <div className="grid gap-0.5 rounded-lg bg-slate-100 p-0.5 mx-2.5 mb-1.5" style={{ gridTemplateColumns: `repeat(${opsi.length > 4 ? 3 : opsi.length}, minmax(0, 1fr))` }}>
      {opsi.map(v => (
        <button key={v} type="button" onClick={() => onPilih(v)} aria-pressed={nilai === v}
          className={`rounded-md py-1 text-[12px] font-bold tabular-nums transition-colors duration-150 ${nilai === v ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{label(v)}</button>
      ))}
    </div>
  );
}

export function MenuSnap({ a }: { a: AlatDesain }) {
  const { snap, setSnap } = a.K;
  return (
    <Menu label={snap.aktif ? `Snap grid aktif · ${labelLangkah(snap.langkah)} · ${snap.sudut}° (G)` : 'Snap grid - geser & putar presisi (G)'} ikon={Grid3x3} aktif={snap.aktif} lebar="w-64"
      teks={snap.aktif ? labelLangkah(snap.langkah) : undefined} teksKelas="hidden 2xl:inline tabular-nums">
      <div className="space-y-2 px-2.5 py-2">
        <Sakelar label="Snap grid" nilai={snap.aktif} onUbah={v => setSnap({ ...snap, aktif: v })} judul="Tombol G" />
        <Sakelar label="Magnet ke benda lain" nilai={snap.magnet} onUbah={v => setSnap({ ...snap, magnet: v })} judul="Saat digeser, benda menempel ke tepi / tengah benda lain dalam jarak 5 cm" />
      </div>
      <GarisMenu />
      <JudulMenu>Langkah geser</JudulMenu>
      <Pilihan nilai={snap.aktif ? snap.langkah as (typeof LANGKAH_SNAP)[number] : null} opsi={LANGKAH_SNAP} label={labelLangkah} onPilih={l => setSnap({ ...snap, aktif: true, langkah: l })} />
      <JudulMenu>Langkah putar</JudulMenu>
      <Pilihan nilai={snap.aktif ? snap.sudut as (typeof SUDUT_SNAP)[number] : null} opsi={SUDUT_SNAP} label={s => `${s}°`} onPilih={s => setSnap({ ...snap, aktif: true, sudut: s })} />
    </Menu>
  );
}

export function MenuTampilan({ a }: { a: AlatDesain }) {
  const { sinarNyata, setSinarNyata, sembunyiTeks, setSembunyiTeks, jarakDinding, setJarakDinding, teksSinar, setTeksSinar, adaProyektor, bayangan, benda, detailBlending, garisUkur,
    gridSinar, setGridSinar, jangkau, jumlahProyektor, kabel, kabelPower, kerucut, labelProduk, setBayangan, setDetailBlending, setGarisUkur, setJangkau, setKabelPower, setKerucut,
    setLabelProduk, setSinar, setTampilBlending, setTampilKabel, setUkur, sinar, tampilBlending, tampilKabel, tampilShare, setTampilShare, ukur, mode2D, opsiGambar, setOpsiGambar } = a.K;
  const ikutTulisan = (s: (v: boolean) => void) => (v: boolean) => { s(v); if (v && sembunyiTeks) setSembunyiTeks(false); };
  const teks = (v: boolean, s: (v: boolean) => void, l: string): Centang => ({
    v: v && !sembunyiTeks, s: ikutTulisan(s), l, j: sembunyiTeks ? 'Tulisan di kanvas sedang mati - menyalakan ini ikut menyalakannya' : undefined,
  });
  const penggaris: Centang = { v: opsiGambar.penggaris, s: v => setOpsiGambar({ penggaris: v }), l: 'Garis ukur manual (penggaris)', j: 'Garis dari alat penggaris (M), tampil di 2D, 3D & cetak' };
  const kelompok2D: { judul: string; isi: Centang[] }[] = [
    { judul: 'Ukuran & label', isi: [
      { v: !sembunyiTeks, s: (v: boolean) => setSembunyiTeks(!v), l: 'Tulisan di gambar', j: 'Semua angka ukuran & label di gambar 2D' },
      { v: ukur, s: ikutTulisan(setUkur), l: 'Ukuran ruang' },
      ...(adaProyektor ? [{ v: jarakDinding, s: ikutTulisan(setJarakDinding), l: 'Jarak badan proyektor ke dinding, lantai & plafon' }] : []),
      teks(labelProduk, setLabelProduk, 'Label produk'),
      { ...penggaris, s: ikutTulisan(penggaris.s) },
    ] },
    { judul: 'Proyektor', isi: adaProyektor ? [
      { v: sinar, s: setSinar, l: 'Sinar & area gambar' },
      ...(sinar ? [teks(teksSinar, setTeksSinar, 'Jarak lempar (L) & ukuran gambar')] : []),
      { v: opsiGambar.kipas, s: (v: boolean) => setOpsiGambar({ kipas: v }), l: 'Arah kipas (exhaust / intake)', j: 'Sisi kipas diisi di Atur proyektor › Produk' },
    ] : [] },
    { judul: 'Gambar 2D', isi: [{ v: opsiGambar.grid, s: (v: boolean) => setOpsiGambar({ grid: v }), l: 'Grid 0,5 m (1 m untuk ruang besar)' }] },
  ].filter(k => k.isi.length);
  const kelompok3D: { judul: string; isi: Centang[] }[] = ([
    { judul: 'Ukuran & label', isi: [
      { v: !sembunyiTeks, s: (v: boolean) => setSembunyiTeks(!v), l: 'Tulisan di kanvas', j: 'Semua tulisan di kanvas: label produk, angka ukuran, keterangan sinar & blending' },
      { v: ukur, s: ikutTulisan(setUkur), l: 'Ukuran' },
      { v: jarakDinding, s: ikutTulisan(setJarakDinding), l: 'Jarak ke dinding, lantai & plafon (semua proyektor)' },
      ...(benda.some(b => DISPLAY.includes(b.jenis)) ? [{ v: garisUkur, s: ikutTulisan(setGarisUkur), l: 'Garis ukuran (mm)' }] : []),
      teks(labelProduk, setLabelProduk, 'Label produk'),
      penggaris,
    ] },
    { judul: 'Analisis', isi: [
      { v: kerucut, s: setKerucut, l: 'Sudut pandang' },
      ...(benda.some(b => b.jenis === 'speaker' || b.jenis === 'speaker-plafon') ? [{ v: jangkau, s: setJangkau, l: 'Jangkauan speaker' }] : []),
      ...(kabel.length ? [{ v: tampilKabel, s: setTampilKabel, l: 'Jalur kabel' }] : []),
      ...(kabel.length && tampilKabel ? [{ v: kabelPower, s: setKabelPower, l: 'Kabel power' }] : []),
      ...(benda.some(nirkabel) ? [{ v: tampilShare, s: setTampilShare, l: 'Share nirkabel' }] : []),
    ] },
    { judul: 'Proyektor', isi: adaProyektor ? [
      { v: sinar, s: setSinar, l: 'Sinar proyektor' },
      ...(sinar ? [{ v: sinarNyata, s: setSinarNyata, l: 'Sinar nyata' }] : []),
      ...(sinar ? [{ v: gridSinar, s: setGridSinar, l: 'Grid sinar' }] : []),
      ...(sinar ? [teks(teksSinar, setTeksSinar, 'Keterangan sinar')] : []),
      ...(jumlahProyektor >= 2 && alatAvBoleh('immersive') ? [{ v: tampilBlending, s: setTampilBlending, l: 'Area blending' }] : []),
      ...(jumlahProyektor >= 2 && tampilBlending && alatAvBoleh('immersive') ? [teks(detailBlending, setDetailBlending, 'Keterangan blending')] : []),
    ] : [] },
    { judul: 'Render', isi: [{ v: bayangan, s: setBayangan, l: 'Bayangan & cahaya' }] },
  ] as { judul: string; isi: Centang[] }[]).filter(k => k.isi.length);
  const kelompok = mode2D ? kelompok2D : kelompok3D;
  const jumlahAktif = kelompok.reduce((n, k) => n + k.isi.filter(c => c.v).length, 0);
  return (
    <Menu
      label={mode2D ? 'Tampil di gambar 2D: ukuran, label, sinar, kipas, grid' : 'Tampil di kanvas: ukuran, label, sinar proyektor, kabel, bayangan'}
      ikon={Layers3}
      teks="Tampilan"
      teksKelas="hidden xl:inline"
      lencana={jumlahAktif}
      lebar="w-64"
    >
      {kelompok.map((k, i) => (
        <div key={k.judul}>
          {i > 0 && <GarisMenu />}
          <JudulMenu>{k.judul}</JudulMenu>
          <div className="space-y-2 px-2.5 pb-1.5 pt-0.5">
            {k.isi.map(c => <Sakelar key={c.l} label={c.l} nilai={c.v} onUbah={c.s} judul={c.j} />)}
          </div>
        </div>
      ))}
      {mode2D && <p className="px-2.5 pb-2 pt-1 text-[11px] leading-snug text-slate-500">Kabel, sudut pandang, speaker, blending & bayangan ada di mode 3D dan tabel Cetak.</p>}
    </Menu>
  );
}
