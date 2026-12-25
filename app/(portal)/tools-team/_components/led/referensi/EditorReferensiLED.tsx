'use client';
import { Catatan } from '../../bersama/Ui';
import { BarisModul } from './BarisModul';
import { PanelKembar } from './PanelKembar';
import { bukaCetak, type Lembar, unduhLembarPNG } from '../../bersama/cetak';
import { TabelHardware } from './TabelHardware';
import { Hapus, NamaBrand, Tambah, th } from './Komponen';
import type { ReferensiLED } from './useReferensiLED';
import { ConfirmDialog, type ConfirmState } from '@/components/dialog/ConfirmDialog';
import { Ikon } from '@/components/ui/Ikon';
import { Modal } from '@/components/dialog/Modal';
import { BRAND_LED, BRAND_UMUM, type BrandLED, brandModul, daftarBrand, type Hardware, type ModulLED } from '@/lib/av/hitung/inti';
import { namaUnik } from '@/lib/av/led/referensi';
import { useEffect, useState } from 'react';

export function EditorReferensiLED({ refLED, buka, onTutup }: { refLED: ReferensiLED; buka: boolean; onTutup: () => void }) {
  const { data: r, ubah, reset, baris, kembar, perubahan, tim, status, galatMuat, muat, kirimKeTim, resetTim, sibuk, pesan } = refLED;
  useEffect(() => { if (buka) void muat(); }, [buka, muat]);
  const { bolehTambah } = tim, adaDraf = perubahan.total > 0;
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const [saringBrand, setSaringBrand] = useState('');
  const brands = daftarBrand(r.brand ?? BRAND_LED, r.modul);
  const tulisBrand = (daftar: BrandLED[], modul = r.modul) => ubah({ ...r, modul, brand: daftar });
  const brandPolos = () => brands.map(({ nama, sendiri }) => ({ nama, sendiri }));
  const kunciBrand = new Map((r.brand ?? []).map((b, i) => [b.nama.trim(), baris.brand[i].terkunci]));
  const brandTerkunci = (nama: string) => !bolehTambah || !!kunciBrand.get(nama) || r.modul.some((m, i) => brandModul(m) === nama && baris.modul[i].terkunci);
  const gantiNamaBrand = (lama: string, baru: string) => {
    if (brands.some(b => b.nama === baru)) return;
    tulisBrand(brandPolos().map(b => (b.nama === lama ? { ...b, nama: baru } : b)),
      r.modul.map(m => (brandModul(m) === lama ? { ...m, brand: baru } : m)));
    if (saringBrand === lama) setSaringBrand(baru);
  };
  const hapusBrand = (nama: string) => {
    const sisa = r.modul.filter(m => brandModul(m) !== nama);
    if (!sisa.length) return;
    tulisBrand(brandPolos().filter(b => b.nama !== nama), sisa);
    if (saringBrand === nama) setSaringBrand('');
  };
  const lembar = (): Lembar => {
    const fmt = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
    const hwBaris = (d: Hardware[]) => d.map(x => [x.nama, x.merek ?? '', x.maksPx.toLocaleString('id-ID'), String(x.port), x.senderBawaan && x.port > 0 ? 'Ya' : 'Tidak', x.ket]);
    const urutBrand = brands.map(b => b.nama);
    const modulUrut = [...r.modul].sort((a, b) => urutBrand.indexOf(brandModul(a)) - urutBrand.indexOf(brandModul(b)) || a.pitch - b.pitch);
    return {
      judul: 'Referensi LED - brand, modul & hardware',
      subjudul: keteranganSumber,
      kepala: [],
      seksi: [
        { judul: 'Brand', jenis: 'tabel', kepala: ['Brand', 'Brand sendiri', 'Jumlah modul'], rataKanan: [2],
          isi: brands.map(b => [b.nama, b.sendiri ? 'Ya' : '—', String(b.jumlah)]) },
        { judul: `Modul / cabinet (${r.modul.length})`, jenis: 'tabel', kepala: ['Brand', 'Model / seri', 'Unit', 'Pitch', 'Ukuran (mm)', 'Pixel', 'Tipe', 'Pemakaian'],
          isi: modulUrut.map(m => [brandModul(m), m.model ?? '—', m.unit === 'cabinet' ? 'Cabinet' : 'Modul', `${m.kode} (${fmt(m.pitch)} mm)`, `${fmt(m.w)} × ${fmt(m.h)}`, `${m.pxW} × ${m.pxH}`, m.tipe, m.guna || '—']) },
        { judul: 'Sending card', jenis: 'tabel', kepala: ['Model', 'Merek', 'Maks pixel', 'Port LAN', 'All-in-one', 'Keterangan'], rataKanan: [2, 3], isi: hwBaris(r.kartu) },
        { judul: 'Video processor', jenis: 'tabel', kepala: ['Model', 'Merek', 'Maks pixel', 'Port LAN', 'All-in-one', 'Keterangan'], rataKanan: [2, 3], isi: hwBaris(r.vp) },
      ],
      catatan: 'Isi sesuai datasheet produk. Video processor dengan sender bawaan dan port LAN > 0 dianggap all-in-one.',
    };
  };
  const [pngStatus, setPngStatus] = useState<'siap' | 'proses' | 'gagal'>('siap');
  const unduhPNG = async () => {
    setPngStatus('proses');
    try { await unduhLembarPNG(lembar(), 'Referensi LED'); setPngStatus('siap'); } catch { setPngStatus('gagal'); setTimeout(() => setPngStatus('siap'), 2500); }
  };
  const selesai = async () => {
    if (kembar.length) document.getElementById('ref-kembar')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (!adaDraf || await kirimKeTim()) onTutup();
  };
  const tambahanTim = Object.keys(tim.penambah).length;
  const tglTim = tim.pada ? new Date(tim.pada).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const keteranganSumber = status === 'galat' ? 'Referensi tim belum bisa dimuat - sementara tabel bawaan.'
    : adaDraf ? `${perubahan.total} perubahan belum dikirim ke tim.`
      : tim.tim ? `Memakai referensi tim${tim.oleh ? ` (terakhir diubah ${tim.oleh}${tglTim ? `, ${tglTim}` : ''})` : ''}.` : 'Memakai tabel bawaan.';
  const setModul = (i: number, p: Partial<ModulLED>) => ubah({
    ...r,
    modul: r.modul.map((m, j) => {
      if (j !== i) return m;
      const baru = { ...m, ...p };
      if (p.pitch !== undefined || p.w !== undefined || p.h !== undefined) {
        baru.pxW = Math.round(baru.w / Math.max(0.1, baru.pitch));
        baru.pxH = Math.round(baru.h / Math.max(0.1, baru.pitch));
      }
      return baru;
    }),
  });
  const salinModul = (i: number) => {
    const m = r.modul[i], sekelompok = r.modul.filter(x => brandModul(x) === brandModul(m) && x.kode === m.kode).map(x => x.model ?? '');
    const salinan = { ...m, model: namaUnik(`${m.model ?? ''} salinan`.trim(), sekelompok).slice(0, 80) };
    ubah({ ...r, modul: [...r.modul.slice(0, i + 1), salinan, ...r.modul.slice(i + 1)] });
  };
  return (
    <>
    <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
    <Modal buka={buka} onTutup={onTutup} ukuran="penuh" ikon={<Ikon nama="⚙" ukuran={18} />}
      judul={<>Referensi brand, modul & hardware {adaDraf && <span className="ml-2 align-middle text-[11px] font-bold px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800">belum dikirim</span>}</>}
      keterangan={`Dipakai bersama seluruh tim. ${bolehTambah
        ? (tim.admin ? 'Anda bisa mengubah semua baris.' : 'Anda bisa menambah baris baru dan mengubah baris yang Anda tambahkan.')
        : 'Akun ini hanya bisa melihat.'} ${keteranganSumber}`}
      footer={
        <div className="flex items-center justify-between gap-2 w-full flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            {adaDraf && (
              <button type="button" disabled={sibuk} onClick={() => setKonfirmasi({ message: `Buang ${perubahan.total} perubahan yang belum dikirim?`, danger: true, confirmLabel: 'Buang', onConfirm: reset })}
                className="text-[12.5px] font-semibold text-blue-700 hover:underline disabled:opacity-50">Buang perubahan</button>
            )}
            {!adaDraf && tim.admin && tim.tim && (
              <button type="button" disabled={sibuk} onClick={() => setKonfirmasi({ message: 'Kembalikan referensi SELURUH TIM ke tabel bawaan?', danger: true, confirmLabel: 'Kembalikan',
                description: `Semua perubahan tim hilang${tambahanTim ? `, termasuk ${tambahanTim} baris yang ditambahkan anggota tim` : ''}. Tidak bisa dibatalkan.`, onConfirm: () => void resetTim() })}
                className="text-[12.5px] font-semibold text-rose-700 hover:underline disabled:opacity-50">Kembalikan tim ke tabel bawaan</button>
            )}
            {status === 'galat' && (
              <span role="alert" className="text-[12px] font-semibold text-rose-700">{galatMuat} <button type="button" onClick={() => void muat()} className="underline">Coba lagi</button></span>
            )}
            {pesan && <span role={pesan.galat ? 'alert' : 'status'} className={`text-[12px] ${pesan.galat ? 'font-semibold text-rose-700' : 'text-emerald-700'}`}>{pesan.teks}</span>}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={() => bukaCetak(lembar())}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold border border-slate-200 text-slate-700 hover:bg-slate-50"><Ikon nama="🖨" ukuran={15} /> Cetak</button>
            <button type="button" onClick={() => void unduhPNG()} disabled={pngStatus === 'proses'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-60">
              <Ikon nama="🖼" ukuran={15} /> {pngStatus === 'proses' ? 'Membuat...' : pngStatus === 'gagal' ? 'PNG gagal' : 'PNG'}
            </button>
            <button type="button" disabled={sibuk} onClick={() => void selesai()} className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50">
              {sibuk ? 'Menyimpan...' : adaDraf ? `Simpan ke tim (${perubahan.total})` : 'Selesai'}
            </button>
          </div>
        </div>
      }>
      <fieldset disabled={sibuk} className="min-w-0 space-y-5">
        <PanelKembar refLED={refLED} onSebelumTunjuk={() => setSaringBrand('')} />
        <div>
          <p className="text-[12.5px] font-bold text-slate-800 mb-1.5">Brand modul</p>
          <div className="flex flex-wrap gap-2">
            {brands.map(br => (
              <div key={br.nama} className={`inline-flex items-center gap-2 rounded-xl border px-2 py-1.5 ${br.sendiri ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200 bg-white'}`}>
                <NamaBrand nilai={br.nama} mati={brandTerkunci(br.nama)} onSimpan={v => gantiNamaBrand(br.nama, v)} />
                <label className="inline-flex items-center gap-1 text-[12px] text-slate-700">
                  <input type="checkbox" className="w-4 h-4" checked={br.sendiri} disabled={brandTerkunci(br.nama)} onChange={e => tulisBrand(brandPolos().map(x => (x.nama === br.nama ? { ...x, sendiri: e.target.checked } : x)))} />
                  Brand sendiri
                </label>
                <span className="text-[11.5px] text-slate-500 tabular-nums">{br.jumlah} modul</span>
                {br.nama !== BRAND_UMUM && !brandTerkunci(br.nama) && (
                  <Hapus label={`Hapus brand ${br.nama}`} onKlik={() => (br.jumlah
                    ? setKonfirmasi({ message: `Hapus brand "${br.nama}"?`, description: `${br.jumlah} modul brand ini ikut terhapus dari referensi.`, danger: true, confirmLabel: 'Hapus', onConfirm: () => hapusBrand(br.nama) })
                    : hapusBrand(br.nama))} />
                )}
              </div>
            ))}
          </div>
          {bolehTambah && <Tambah teks="Tambah brand" onKlik={() => tulisBrand([...brandPolos(), { nama: namaUnik('Brand baru', brands.map(b => b.nama)), sendiri: false }])} />}
          <Catatan>&quot;Brand sendiri&quot; = brand buatan perusahaan, tampil paling atas di kalkulator. Isi modul tiap brand dari datasheet-nya.</Catatan>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
            <p className="text-[12.5px] font-bold text-slate-800">Modul / cabinet LED</p>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Saring brand">
              {[{ nama: '', jumlah: r.modul.length, sendiri: false }, ...brands].map(br => {
                const on = saringBrand === br.nama;
                return (
                  <button key={br.nama || 'semua'} type="button" onClick={() => setSaringBrand(br.nama)} aria-pressed={on}
                    className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold border ${on ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
                    {br.nama || 'Semua'} <span className={on ? 'text-white/80' : 'text-slate-500'}>{br.jumlah}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="relative overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className={th}>No</th><th className={th}>Brand</th><th className={th}>Model / seri</th><th className={th}>Unit</th>
                  <th className={th}>Pitch</th><th className={th}>Pitch (mm)</th><th className={th}>Lebar (mm)</th><th className={th}>Tinggi (mm)</th>
                  <th className={th}>Pixel W</th><th className={th}>Pixel H</th><th className={th}>Tipe</th><th className={th}>Pemakaian</th><th className={th}>Ditambahkan</th>
                  <th className={th}><span className="sr-only">Salin / hapus</span></th>
                </tr>
              </thead>
              <tbody>
                {r.modul.map((m, i) => (saringBrand && brandModul(m) !== saringBrand ? null : (
                  <BarisModul key={i} i={i} m={m} info={baris.modul[i]} brands={brands.map(b => b.nama)} aksi={{
                    ubah: p => setModul(i, p), salin: bolehTambah ? () => salinModul(i) : undefined,
                    hapus: r.modul.length > 1 ? () => ubah({ ...r, modul: r.modul.filter((_, j) => j !== i) }) : undefined,
                  }} />
                )))}
              </tbody>
            </table>
          </div>
          {saringBrand && !r.modul.some(m => brandModul(m) === saringBrand) && (
            <p className="text-[12px] text-slate-500 mt-2">Brand {saringBrand} belum punya modul - tambahkan dari datasheet-nya.</p>
          )}
          {bolehTambah && <Tambah teks={`Tambah modul${saringBrand ? ` ${saringBrand}` : ''}`} onKlik={() => ubah({ ...r, modul: [...r.modul, {
            ...(saringBrand && saringBrand !== BRAND_UMUM ? { brand: saringBrand } : {}),
            kode: namaUnik('P baru', r.modul.map(m => m.kode)), pitch: 2.5, w: 320, h: 160, pxW: 128, pxH: 64, tipe: 'Indoor', guna: '',
          }] })} />}
        </div>

        <TabelHardware jenis="kartu" judul="Sending card" data={r.kartu} info={baris.kartu} onUbah={kartu => ubah({ ...r, kartu })} tampilSender={false} bolehTambah={bolehTambah} />
        <TabelHardware jenis="vp" judul="Video processor" data={r.vp} info={baris.vp} onUbah={vp => ubah({ ...r, vp })} tampilSender bolehTambah={bolehTambah} />
        <Catatan>Video processor dengan &quot;Sender bawaan&quot; dan port LAN &gt; 0 dianggap all-in-one. Port 0 = perlu sending card terpisah.</Catatan>
      </fieldset>
    </Modal>
    </>
  );
}
