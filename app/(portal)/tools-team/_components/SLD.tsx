'use client';
import { useEffect, useRef, useState } from 'react';
import { CopyPlus, Expand, PackagePlus, Minimize, PanelRight, Redo2, RotateCw, Trash2, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { ConfirmDialog, type ConfirmState } from '@/components/dialog/ConfirmDialog';
import { sudutSah } from '@/lib/sld/gambar/geometri';
import { LembarBoq } from './sld/panel/LembarBoq';
import { BilahRuang } from './sld/panel/BilahRuang';
import { semuaPerangkat } from '@/lib/sld/ruang';
import { BilahSimpan } from './sld/panel/BilahSimpan';
import { useSimpanSLD } from './sld/useSimpanSLD';
import { kelasIkon, Pemisah, TombolIkon } from './bersama/MenuBilah';
import { BilahSusun } from './sld/panel/BilahSusun';
import { Sheet2 } from './sld/kanvas/Sheet2';
import { CariGanti } from './sld/modal/CariGanti';
import { KanvasSLD } from './sld/kanvas/KanvasSLD';
import { PanelSamping } from './sld/panel/PanelSamping';
import { PopupGeser } from './sld/modal/PopupGeser';
import { useKeadaanSLD } from './sld/useKeadaanSLD';
import { useKatalogTim } from './sld/useKatalogTim';
import { DialogObjekTim } from './sld/panel/KatalogTim';
import { tambahDariAlat } from './sld/terima-alat';
import { kirimKeAlat, useTitipan } from './bersama/antar-alat';
import { bagianBoq } from '@/lib/sld/ekspor/boq';
import { useLayarPenuhAlat } from './bersama/layar-penuh';
import { usePintasanSLD } from './sld/usePintasanSLD';
import type { Sheet } from './sld/usePintasanSLD';
import { useSetelanSLD } from './sld/useSetelanSLD';
import { PilihAlat } from './sld/PilihAlat';
import { TabLembar } from './sld/TabLembar';
import { POPUP_KANAN, TAB_KIRI } from './sld/panel-geser';
import { MenuLembar } from './sld/MenuLembar';
import { MenuEkspor } from './sld/MenuEkspor';
import { LaciKatalog } from './sld/LaciKatalog';

export function SLD() {
  const a = useKeadaanSLD();
  const tim = useKatalogTim();
  const tanpaKoneksi = !!a.proyek.tanpaKoneksi;
  const { segarkanFotoTim, proyek } = a;
  useEffect(() => { if (tim.status === 'siap') segarkanFotoTim(tim.daftar); }, [tim.status, tim.daftar, proyek, segarkanFotoTim]);
  const [sheet, setSheet] = useState<Sheet>(1);
  const [zoom, setZoom] = useState(1);
  const [sibuk, setSibuk] = useState('');
  const [pesan, setPesan] = useState<{ t: string; galat?: boolean } | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const simpan = useSimpanSLD(a);
  const aRef = useRef(a);
  const { simpleMode, setSimple, ikutSheet, setIkutSheet, tampilan, setTampilan } = useSetelanSLD(); aRef.current = a;
  const opsi = { logo: a.logo, simple: simpleMode, sheet2: ikutSheet.s2 && !tanpaKoneksi, sheet3: ikutSheet.s3 };
  const isiEkspor = simpleMode ? 'Sheet 1' : ['Sheet 1', opsi.sheet2 && 'Sheet 2', opsi.sheet3 && 'Sheet 3 BOQ'].filter(Boolean).join(' + ');
  const [cariBuka, setCariBuka] = useState(false);

  usePintasanSLD({ aRef, setSheet, setKonfirmasi, setPesan, setCariBuka });

  const jalankan = async (label: string, f: () => Promise<void>) => {
    setSibuk(label); setPesan(null);
    try { await f(); } catch (e) { setPesan({ t: e instanceof Error ? e.message : 'Ekspor gagal.', galat: true }); } finally { setSibuk(''); }
  };
  const ganti = (judul: string, f: () => void) => {
    if (!semuaPerangkat(a.proyek).length && !a.dok.kabel.length) { f(); return; }
    setKonfirmasi({ message: judul, description: 'Diagram yang sedang dibuka akan diganti. Ekspor terlebih dahulu bila masih diperlukan.', confirmLabel: 'Ganti', danger: true, onConfirm: f });
  };

  const dibukaRef = useRef(false);
  useEffect(() => {
    if (!a.siap || dibukaRef.current) return;
    dibukaRef.current = true;
    const sp = new URLSearchParams(window.location.search);
    const id = sp.get('sld');
    if (id && /^[0-9a-f-]{36}$/i.test(id)) void simpan.buka(id, Number(sp.get('versi')) || undefined);
  }, [a.siap, simpan]);
  const [penuh, aturPenuh] = useLayarPenuhAlat();
  const [kiri, setKiri] = useState(false);
  const [panelBuka, setPanelBuka] = useState(false);
  const [ditutupUntuk, setDitutupUntuk] = useState<string | null>(null);

  useTitipan('sld', t => {
    const { masuk, lewat } = tambahDariAlat(a, t.barang);
    if (t.project && !a.dok.blok.proyek.trim()) a.ubahBlok({ proyek: t.project });
    setSheet(1);
    setPesan(masuk
      ? { t: `${masuk} perangkat dari ${t.sumber} ditambahkan ke diagram${lewat ? ` (${lewat} tidak muat, batas perangkat tercapai)` : ''}. Rapikan posisinya lalu hubungkan dengan alat Kabel.` }
      : { t: 'Diagram sudah penuh - hapus atau pindah ke ruang lain terlebih dahulu.', galat: true });
  }, a.siap);

  if (!a.siap) return <div className="h-[420px] grid place-items-center text-sm text-slate-500">Memuat SLD...</div>;

  const kanan = sheet === 1 && (panelBuka || (!!a.pilih && ditutupUntuk !== a.pilih.id));
  const tutupKanan = () => { setPanelBuka(false); setDitutupUntuk(a.pilih?.id ?? null); };
  const tunggal = a.terpilih.length <= 1 ? a.pilih : null;
  const kanvas = sheet === 1;
  const bisaPutar = kanvas && (tunggal?.jenis === 'p' || tunggal?.jenis === 't');
  const bisaSalin = kanvas && a.terpilih.length > 0 && !(tunggal?.jenis === 'k');
  const putar = (sudut: number) => {
    if (!tunggal) return;
    const t = tunggal.jenis === 't' ? a.dok.teks.find(q => q.id === tunggal.id) : undefined;
    if (t) a.ubahTeks(t.id, { putar: sudutSah((t.putar ?? 0) + sudut) || undefined });
    else if (tunggal.jenis === 'p') a.putarPerangkat(tunggal.id, sudut);
  };
  const hapusPilihan = () => { if (a.terpilih.length > 1) a.hapusTerpilih(); else if (a.pilih) a.hapus(a.pilih); };
  const ekspor = (k: string, f: () => Promise<void>) => () => void jalankan(k, f);
  const keChecklist = () => {
    const bagian = bagianBoq(a.proyek), banyak = bagian.length > 1;
    const n = kirimKeAlat('cekbarang', {
      sumber: 'BOQ Single Line Diagram', project: a.dok.blok.proyek,
      barang: bagian.flatMap(b => b.baris.map(r => ({
        nama: r.contoh.nama || r.model || r.merek, spek: [r.merek, r.model].filter(Boolean).join(' '), qty: r.qty, satuan: r.satuan,
        ...(banyak ? { kategori: b.judul } : {}),
      }))),
    });
    if (!n) setPesan({ t: 'BOQ masih kosong - tambahkan perangkat terlebih dahulu.', galat: true });
  };
  return (
    <div data-tanpa-miring className={penuh ? 'fixed top-0 right-0 bottom-0 left-0 z-[900] bg-slate-100 p-2 flex flex-col gap-2' : 'space-y-3'}>
      <section aria-label="Toolbar SLD" className="relative z-30 rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        <div className="flex flex-wrap items-center gap-0.5 px-1.5 py-1">
          <BilahSimpan a={a} s={simpan} onBaru={() => ganti('Mulai SLD baru?', () => { a.baru(); simpan.lepas(); })}
            onContoh={() => ganti('Buka contoh SLD Voice Kamar Pasien?', () => { a.contoh(); simpan.lepas(); })} />
          <input value={a.dok.blok.proyek} onChange={e => a.ubahBlok({ proyek: e.target.value })} placeholder="Nama proyek" aria-label="Nama proyek"
            title="Nama proyek - tampil di Sheet 1, 2 & 3"
            className="h-8 w-32 sm:w-48 rounded-lg border border-transparent bg-slate-50 px-2.5 text-[13px] font-semibold text-slate-800 placeholder:font-normal hover:border-slate-200 focus:border-blue-400 focus:bg-white focus:outline-hidden" />
          <Pemisah />
          <TombolIkon ikon={Undo2} label="Batal (Ctrl+Z)" onClick={a.riwayat.undo} disabled={!a.riwayat.bisaUndo} />
          <TombolIkon ikon={Redo2} label="Ulang (Ctrl+Y)" onClick={a.riwayat.redo} disabled={!a.riwayat.bisaRedo} />
          <Pemisah />
          <button type="button" onClick={() => { setSheet(1); setKiri(v => !v); }} aria-pressed={kiri && kanvas} title="Tambah perangkat dari katalog"
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 mr-1 rounded-lg text-[12.5px] font-bold border transition-colors duration-150 ${
              kiri && kanvas ? 'border-blue-600 bg-blue-600 text-white' : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
            <PackagePlus size={16} /> Perangkat
          </button>
          <PilihAlat kanvas={kanvas} a={a} setSheet={setSheet} />
          <Pemisah />
          <TombolIkon ikon={CopyPlus} label="Duplikat (Ctrl+D - tekan lagi mengulang geseran terakhir)" onClick={() => { a.gandakan(); }} disabled={!bisaSalin} />
          <TombolIkon ikon={RotateCw} label="Putar 90° (R)" onClick={() => putar(90)} disabled={!bisaPutar} />
          <TombolIkon ikon={Trash2} label="Hapus (Delete)" onClick={hapusPilihan} disabled={!kanvas || !a.terpilih.length} className="hover:!bg-rose-50 hover:!text-rose-700" />
          <div className="ml-auto flex flex-wrap items-center justify-end gap-0.5">
            <CariGanti a={a} buka={cariBuka} onBuka={setCariBuka} onPilih={() => { setSheet(1); setPanelBuka(true); }} />
            <Pemisah />
            <TombolIkon ikon={ZoomOut} label="Perkecil" onClick={() => setZoom(z => Math.max(1, Math.round((z - 0.25) * 4) / 4))} disabled={!kanvas || zoom <= 1} />
            <button type="button" className={`${kelasIkon} w-12 tabular-nums`} onClick={() => setZoom(1)} disabled={!kanvas} title="Pas layar" aria-label="Pas layar">
              {Math.round(zoom * 100)}%
            </button>
            <TombolIkon ikon={ZoomIn} label="Perbesar" onClick={() => setZoom(z => Math.min(4, z + 0.25))} disabled={!kanvas || zoom >= 4} />
            <Pemisah />
            <TombolIkon ikon={PanelRight} label="Panel properti" aktif={kanan} onClick={() => { setSheet(1); if (kanan) tutupKanan(); else setPanelBuka(true); }} />
            <TombolIkon ikon={penuh ? Minimize : Expand} label={penuh ? 'Keluar layar penuh (Esc)' : 'Layar penuh'} aktif={penuh} onClick={() => aturPenuh(!penuh)} />
            <MenuLembar
              a={a} tanpaKoneksi={tanpaKoneksi} sheet={sheet} setSheet={setSheet} tampilan={tampilan}
              setTampilan={setTampilan}
            />
            <Pemisah />
            <MenuEkspor
              sibuk={sibuk} simpleMode={simpleMode} setSimple={setSimple} opsi={opsi} setIkutSheet={setIkutSheet}
              ikutSheet={ikutSheet} tanpaKoneksi={tanpaKoneksi} isiEkspor={isiEkspor} ekspor={ekspor} a={a}
              keChecklist={keChecklist}
            />
          </div>
        </div>
        {kanvas && <BilahSusun a={a} onPesan={t => setPesan({ t })} />}
        <BilahRuang a={a} konfirmasi={setKonfirmasi} kanan={(
          <TabLembar tanpaKoneksi={tanpaKoneksi} sheet={sheet} setSheet={setSheet} simpleMode={simpleMode} />
        )} />
      </section>
      {[pesan, simpan.pesan].map((x, i) => x && (
        <p key={i} className={`rounded-lg px-3 py-2 text-[13px] ${x.galat ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800'}`}>{x.t}</p>
      ))}
      {a.galatSimpan && (
        <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[12.5px] text-amber-900">
          Draf tidak muat di penyimpanan peramban (foto terlalu banyak). Ekspor hasilnya agar tidak hilang.
        </p>
      )}
      <div className={`relative overflow-hidden rounded-xl ${penuh ? 'flex-1 min-h-0' : ''}`}>
        {sheet === 1 ? <KanvasSLD a={a} zoom={zoom} penuh={penuh} simple={simpleMode} onZoom={setZoom} grid={tampilan.grid} jepret={tampilan.jepret} /> : sheet === 3 ? <LembarBoq a={a} /> : !tanpaKoneksi ? <Sheet2 a={a} /> : (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-[13px] text-slate-600">
            Sheet 2 tidak dipakai untuk proyek ini. Centang <b>Pakai Sheet 2</b> bila perlu daftar koneksi.
          </p>
        )}
        {sheet === 1 && (<>
          <LaciKatalog kiri={kiri} setKiri={setKiri} a={a} tim={tim} setKonfirmasi={setKonfirmasi} />
          {!kiri && <button type="button" onClick={() => setKiri(true)} className={TAB_KIRI}>Perangkat</button>}
          <PopupGeser buka={kanan} judul="Properti · seret untuk pindah" className={POPUP_KANAN}>
            <PanelSamping a={a} onTutup={tutupKanan} tim={tim} />
          </PopupGeser>
        </>)}
      </div>
      {tim.form && <DialogObjekTim key={`${tim.form.item?.id ?? 'baru'}|${tim.form.sumberFoto ?? ''}`} tim={tim} form={tim.form} />}
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
    </div>
  );
}

export default SLD;
