'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, FileDown, FileSpreadsheet, Pencil, Plus, RotateCcw, Search, Trash2, Upload } from 'lucide-react';
import { getSession } from '@/lib/auth/sesi';
import { ConfirmDialog, type ConfirmState } from '@/components/dialog/ConfirmDialog';
import {
  bacaDraf, dokBaru, type DokChecklist, type ItemBarang, itemBaru, MAKS_ITEM, MAKS_PENANDA, type Penanda, ringkas, selisihTerima, snGanda,
} from '@/lib/checklist/barang';
import { Catatan, Kartu, kelasInput, Nilai, Segmen } from './bersama/Ui';
import { BarisBarang, GRID_CEK } from './cekbarang/BarisBarang';
import { PadTtd } from './cekbarang/PadTtd';
import { FormTambah } from './cekbarang/FormTambah';
import { type Impor, PratinjauImpor } from './cekbarang/PratinjauImpor';
import { useFotoCek } from './cekbarang/useFotoCek';
import { TombolLabelQr } from './cekbarang/LabelQr';
import { useTitipan } from './bersama/antar-alat';
import { imporBerkas, unduhExcelHasil, unduhPdfChecklist, unduhTemplate } from './cekbarang/berkas';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { adapterTim } from './bersama/berkas/tipe';
import { useBerkas } from './bersama/berkas/useBerkas';
import { BilahFile } from './bersama/berkas/BilahFile';
import { DialogBerkas } from './bersama/berkas/DialogBerkas';

const KUNCI = 'tools-team-checklist-barang-v1';
const TERIMA = '.xlsx,.xls,.csv,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv';

const hariIni = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};
function muatDraf(): DokChecklist | null {
  try { return bacaDraf(JSON.parse(localStorage.getItem(KUNCI) ?? 'null')); } catch { return null; }
}

type Saring = 'semua' | 'belum' | 'ok' | 'tidak' | 'kurang';

const adapterCek = adapterTim('cekbarang', 'checklist barang', x => {
  const d = x as DokChecklist;
  return [d.project, d.nomor, `${d.items.length} barang`].filter(Boolean).join(' · ');
});

const kelasTombol = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60';

function Isian({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">{label}</span>
      {children}
    </label>
  );
}

export function ChecklistBarang() {
  const [d, setD] = useState<DokChecklist>(() => muatDraf() ?? dokBaru(hariIni()));
  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch {  } }, 400);
    return () => clearTimeout(t);
  }, [d]);

  const [ubah, setUbah] = useState(false);
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState<Saring>('semua');
  const [impor, setImpor] = useState<Impor | null>(null);
  const [sibuk, setSibuk] = useState<'' | 'baca' | 'pdf' | 'template' | 'excel'>('');
  const [pesan, setPesan] = useState<{ t: string; galat?: boolean } | null>(null);
  const [seret, setSeret] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const inputBerkas = useRef<HTMLInputElement>(null);
  const [hanyaLihat] = useState(() => isPimpinan(getSession()));
  const berkas = useBerkas({
    adapter: adapterCek, data: d, hanyaLihat, namaAwal: () => d.judul.trim() || `Checklist ${d.tanggal}`,
    terapkan: x => { const v = bacaDraf(x); if (!v) return false; setD(v); setImpor(null); setUbah(false); return true; },
  });

  const galatFoto = useCallback((t: string) => setPesan({ t, galat: true }), []);
  const idItem = useMemo(() => d.items.map(it => it.id), [d.items]);
  const foto = useFotoCek(idItem, galatFoto);
  useTitipan('cekbarang', t => {
    const items: ItemBarang[] = [];
    let grup = '';
    for (const b of t.barang) {
      if (b.kategori && b.kategori !== grup) { grup = b.kategori; items.push(itemBaru({ nama: grup, grup: true })); }
      items.push(itemBaru({ nama: b.nama.slice(0, 500), spek: (b.spek ?? '').slice(0, 500), qty: String(b.qty), satuan: b.satuan ?? '', ket: (b.ket ?? '').slice(0, 500) }));
    }
    setImpor({ nama: t.sumber, items: items.slice(0, MAKS_ITEM), buang: new Set(), project: t.project });
    setUbah(false); setCari(''); setSaring('semua'); setPesan(null);
  });
  const r = useMemo(() => ringkas(d.items), [d.items]);
  const ganda = useMemo(() => snGanda(d.items), [d.items]);
  const nomor = useMemo(() => {
    const m = new Map<string, number>();
    let n = 0;
    for (const it of d.items) if (!it.grup) m.set(it.id, ++n);
    return m;
  }, [d.items]);
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q && saring === 'semua') return d.items;
    return d.items.filter(it => !it.grup
      && (saring === 'semua' || (saring === 'belum' ? !it.status : saring === 'kurang' ? (selisihTerima(it)?.kurang ?? 0) > 0 : it.status === saring))
      && (!q || `${it.nama} ${it.spek} ${it.ket} ${it.sn ?? ''}`.toLowerCase().includes(q)));
  }, [d.items, cari, saring]);

  const ubahDok = (p: Partial<DokChecklist>) => setD(x => ({ ...x, ...p }));
  const ubahItem = useCallback((id: string, p: Partial<ItemBarang>) =>
    setD(x => ({ ...x, items: x.items.map(it => (it.id === id ? { ...it, ...p } : it)) })), [setD]);
  const hapusItem = useCallback((id: string) => setD(x => ({ ...x, items: x.items.filter(it => it.id !== id) })), [setD]);
  const ubahPenanda = (i: number, p: Partial<Penanda>) => setD(x => ({ ...x, penanda: x.penanda.map((v, j) => (j === i ? { ...v, ...p } : v)) }));

  const tambahItem = (isi: Pick<ItemBarang, 'nama' | 'spek' | 'qty' | 'satuan'>) => {
    setD(x => (x.items.length >= MAKS_ITEM ? x : { ...x, items: [...x.items, itemBaru(isi)] }));
    setCari(''); setSaring('semua'); setPesan(null);
  };

  const bacaBerkas = async (f?: File | null) => {
    if (!f || sibuk) return;
    setSibuk('baca'); setPesan(null);
    try { setImpor({ nama: f.name, items: await imporBerkas(f), buang: new Set() }); } catch (e) {
      setPesan({ t: e instanceof Error ? e.message : 'Berkas gagal dibaca.', galat: true });
    } finally {
      setSibuk('');
      if (inputBerkas.current) inputBerkas.current.value = '';
    }
  };
  const pakaiImpor = (cara: 'ganti' | 'tambah') => {
    if (!impor) return;
    const baru = impor.items.filter(it => !impor.buang.has(it.id));
    setD(x => ({ ...x, project: x.project || impor.project || '', items: (cara === 'ganti' ? baru : [...x.items, ...baru]).slice(0, MAKS_ITEM) }));
    setPesan({ t: `${baru.filter(it => !it.grup).length} barang dari ${impor.nama} ${cara === 'ganti' ? 'dipakai' : 'ditambahkan'}.` });
    setImpor(null); setUbah(false); setCari(''); setSaring('semua');
  };

  const unduhPdf = async () => {
    setSibuk('pdf'); setPesan(null);
    try {
      const u = getSession<{ full_name?: string; username?: string }>();
      const oleh = u?.full_name || u?.username;
      const waktu = new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      await unduhPdfChecklist(d, `Dicetak ${waktu}${oleh ? ` oleh ${oleh}` : ''}`, foto.foto);
    } catch (e) {
      setPesan({ t: e instanceof Error ? e.message : 'PDF gagal dibuat.', galat: true });
    } finally { setSibuk(''); }
  };

  const sisaKeSesuai = () => {
    if (!r.belum) return;
    setKonfirmasi({
      message: `Tandai ${r.belum} barang yang belum dicek sebagai sesuai / ada?`, confirmLabel: 'Tandai sesuai',
      onConfirm: () => setD(x => ({ ...x, items: x.items.map(it => (it.grup || it.status ? it : { ...it, status: 'ok' })) })),
    });
  };
  const kosongkanCek = () => setKonfirmasi({
    message: 'Kosongkan semua hasil cek?', description: 'Status cek, keterangan, qty diterima, serial number, foto bukti & tanda tangan dikosongkan. Daftar barang tetap.', danger: true, confirmLabel: 'Kosongkan',
    onConfirm: () => {
      setD(x => ({ ...x, items: x.items.map(it => ({ ...it, status: '', ket: '', diterima: undefined, sn: undefined })), penanda: x.penanda.map(p => ({ ...p, ttd: '' })) }));
      foto.kosongkan();
    },
  });
  const mulaiBaru = () => setKonfirmasi({
    message: 'Mulai checklist baru?', description: 'Daftar, hasil cek & tanda tangan saat ini dihapus dari perangkat ini.', danger: true, confirmLabel: 'Mulai baru',
    onConfirm: () => {
      setD(x => ({ ...dokBaru(hariIni()), penanda: x.penanda.map(p => ({ ...p, ttd: '' })) }));
      setImpor(null); setUbah(false); setCari(''); setSaring('semua'); setPesan(null); berkas.pakaiFile(null); foto.kosongkan();
    },
  });

  const dicek = r.ok + r.tidak;
  const persen = r.total ? Math.round((dicek / r.total) * 100) : 0;

  return (
    <div className="space-y-4 pb-24">
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white border border-slate-200 px-3 py-2 print:hidden">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Berkas</span>
        <BilahFile b={berkas} />
      </div>
      <DialogBerkas b={berkas} />
      <Kartu judul="Dokumen">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <Isian label="Judul" className="lg:col-span-2"><input value={d.judul} onChange={e => ubahDok({ judul: e.target.value })} placeholder="Checklist Barang" className={kelasInput} /></Isian>
          <Isian label="No. dokumen / PO"><input value={d.nomor} onChange={e => ubahDok({ nomor: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
          <Isian label="Tanggal"><input type="date" value={d.tanggal} onChange={e => ubahDok({ tanggal: e.target.value })} className={kelasInput} /></Isian>
          <Isian label="Project / Customer"><input value={d.project} onChange={e => ubahDok({ project: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
          <Isian label="Lokasi"><input value={d.lokasi} onChange={e => ubahDok({ lokasi: e.target.value })} placeholder="Opsional" className={kelasInput} /></Isian>
        </div>
      </Kartu>

      <Kartu judul={`Daftar Barang${r.total ? ` (${r.total})` : ''}`} aksi={
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => inputBerkas.current?.click()} disabled={!!sibuk} className={kelasTombol}>
            <Upload size={15} /> {sibuk === 'baca' ? 'Membaca…' : 'Impor Excel / PDF'}
          </button>
          <button type="button" disabled={!!sibuk} className={kelasTombol} title="Unduh contoh format Excel"
            onClick={async () => { setSibuk('template'); try { await unduhTemplate(); } catch { setPesan({ t: 'Template gagal dibuat - periksa koneksi.', galat: true }); } finally { setSibuk(''); } }}>
            <FileSpreadsheet size={15} /> Template Excel
          </button>
          <TombolLabelQr d={d} kelas={kelasTombol} />
        </div>
      }>
        <input ref={inputBerkas} type="file" accept={TERIMA} className="hidden" onChange={e => void bacaBerkas(e.target.files?.[0])} />

        {pesan && (
          <p role={pesan.galat ? 'alert' : 'status'} className={`mb-3 rounded-xl px-3 py-2 text-[13px] ${pesan.galat ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
            {pesan.t}
          </p>
        )}

        {impor ? (
          <PratinjauImpor impor={impor} adaDaftar={d.items.length > 0} onUbah={setImpor} onPakai={pakaiImpor} onBatal={() => setImpor(null)} />
        ) : !d.items.length ? (
          <div onDragOver={e => { e.preventDefault(); setSeret(true); }} onDragLeave={() => setSeret(false)}
            onDrop={e => { e.preventDefault(); setSeret(false); void bacaBerkas(e.dataTransfer.files?.[0]); }}
            className={`rounded-2xl border-2 border-dashed px-4 py-10 text-center ${seret ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-slate-50/60'}`}>
            <Upload size={28} className="mx-auto text-slate-400" />
            <p className="mt-2 text-[14px] font-semibold text-slate-800">Impor daftar barang dari Excel atau PDF</p>
            <p className="mt-1 text-[12.5px] text-slate-500">Seret berkas ke sini, atau ketik barang satu per satu di bawah.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => inputBerkas.current?.click()} disabled={!!sibuk}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60">
                <Upload size={15} /> {sibuk === 'baca' ? 'Membaca…' : 'Pilih berkas'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Nilai label="Total barang" nilai={r.total} />
              <Nilai label="Sesuai / ada" nilai={r.ok} nada={r.ok ? 'baik' : undefined} />
              <Nilai label="Tidak sesuai" nilai={r.tidak} nada={r.tidak ? 'buruk' : undefined} />
              <Nilai label="Belum dicek" nilai={r.belum} nada={r.belum ? 'awas' : 'baik'} />
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100} aria-label="Progres cek">
              <div className="h-full flex">
                <div className="bg-emerald-500" style={{ width: `${r.total ? (r.ok / r.total) * 100 : 0}%` }} />
                <div className="bg-rose-500" style={{ width: `${r.total ? (r.tidak / r.total) * 100 : 0}%` }} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative flex-1 min-w-48">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari barang…" aria-label="Cari barang" className={`${kelasInput} pl-9`} />
              </label>
              {!ubah && (
                <div className={`w-full sm:w-auto ${r.kurang || saring === 'kurang' ? 'sm:min-w-[30rem]' : 'sm:min-w-88'}`}>
                  <Segmen<Saring> nilai={saring} onUbah={setSaring} opsi={[
                    { v: 'semua', l: 'Semua' }, { v: 'belum', l: `Belum ${r.belum}` }, { v: 'ok', l: `✓ ${r.ok}` }, { v: 'tidak', l: `✗ ${r.tidak}` },
                    ...(r.kurang || saring === 'kurang' ? [{ v: 'kurang' as const, l: `Kurang ${r.kurang}` }] : []),
                  ]} />
                </div>
              )}
              <button type="button" onClick={() => setUbah(v => !v)} aria-pressed={ubah}
                className={ubah ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-bold bg-blue-700 text-white hover:bg-blue-800' : kelasTombol}>
                <Pencil size={15} /> {ubah ? 'Selesai ubah' : 'Ubah daftar'}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden">
              {!ubah && (
                <div className={`hidden sm:grid ${GRID_CEK} px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600`}>
                  <span className="text-center">No</span><span>Nama barang</span><span>Qty</span><span className="text-center">Cek</span><span>Keterangan</span>
                </div>
              )}
              {tampil.length ? (
                <ul className="divide-y divide-slate-100">
                  {tampil.map(it => (
                    <BarisBarang key={it.id} it={it} no={nomor.get(it.id) ?? 0} ubah={ubah} foto={foto.foto[it.id]} ganda={ganda.get(it.id)}
                      onUbah={ubahItem} onHapus={hapusItem} onFoto={foto.tambah} onHapusFoto={foto.hapus} />
                  ))}
                </ul>
              ) : <p className="px-3 py-6 text-center text-[13px] text-slate-500">Tidak ada barang yang cocok.</p>}
            </div>

          </div>
        )}

        {!impor && (
          <div className="mt-3 space-y-3">
            <FormTambah onTambah={tambahItem} penuh={d.items.length >= MAKS_ITEM} />
            {!ubah && r.belum > 0 && (
              <button type="button" onClick={sisaKeSesuai} className={kelasTombol} title="Tandai semua barang yang belum dicek sebagai sesuai">
                <CheckCheck size={15} /> Sisa {r.belum} → sesuai
              </button>
            )}
          </div>
        )}
      </Kartu>

      <Kartu judul="Catatan & tanda tangan">
        <Isian label="Catatan (opsional)">
          <textarea value={d.catatan} onChange={e => ubahDok({ catatan: e.target.value })} rows={2} className={`${kelasInput} resize-y`}
            placeholder="Mis. barang diterima dalam kondisi baik, kekurangan menyusul…" />
        </Isian>
        <div className="mt-4 flex items-center gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Penanda tangan</span>
          <Catatan>Tanda tangan bisa langsung digores di kotak (mouse / jari). Biarkan kosong bila ditandatangani basah setelah PDF dicetak - garis tanda tangan tetap ada di PDF.</Catatan>
        </div>
        <div className={`mt-2 grid grid-cols-1 sm:grid-cols-2 ${d.penanda.length >= 3 ? 'lg:grid-cols-3' : ''} ${d.penanda.length === 4 ? 'xl:grid-cols-4' : ''} gap-3`}>
          {d.penanda.map((p, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input value={p.label} onChange={e => ubahPenanda(i, { label: e.target.value })} aria-label="Peran penanda tangan"
                  className="flex-1 min-w-0 bg-transparent text-[13px] font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-200 rounded-sm px-1" />
                {d.penanda.length > 1 && (
                  <button type="button" onClick={() => setD(x => ({ ...x, penanda: x.penanda.filter((_, j) => j !== i) }))}
                    aria-label={`Hapus kolom ${p.label}`} title="Hapus kolom tanda tangan" className="w-8 h-8 grid place-items-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <PadTtd nilai={p.ttd} label={p.label} onUbah={v => ubahPenanda(i, { ttd: v })} />
              <input value={p.nama} onChange={e => ubahPenanda(i, { nama: e.target.value })} placeholder="Nama jelas" aria-label={`Nama ${p.label}`} className={kelasInput} />
            </div>
          ))}
        </div>
        {d.penanda.length < MAKS_PENANDA && (
          <button type="button" onClick={() => setD(x => ({ ...x, penanda: [...x.penanda, { label: 'Mengetahui', nama: '', ttd: '' }] }))} className={`${kelasTombol} mt-3`}>
            <Plus size={15} /> Tambah kolom tanda tangan
          </button>
        )}
      </Kartu>

      <div className="sticky bottom-3 z-10">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm px-3 py-2.5 shadow-lg">
          <p className="text-[13px] text-slate-700 tabular-nums mr-auto">
            <b>{dicek}</b> / {r.total} dicek{r.tidak ? <span className="text-rose-700"> · {r.tidak} tidak sesuai</span> : null}
            {r.kurang ? <span className="text-amber-700"> · {r.kurang} qty kurang</span> : null}
          </p>
          {d.items.length > 0 && (
            <button type="button" onClick={kosongkanCek} className={kelasTombol} title="Kosongkan hasil cek, daftar tetap"><RotateCcw size={15} /> <span className="hidden sm:inline">Ulang cek</span></button>
          )}
          <button type="button" onClick={mulaiBaru} className={kelasTombol}><Trash2 size={15} /> <span className="hidden sm:inline">Mulai baru</span></button>
          <button type="button" disabled={!!sibuk || !d.items.length} className={kelasTombol} title="Unduh hasil cek (qty diterima, SN, status) sebagai Excel"
            onClick={async () => { setSibuk('excel'); try { await unduhExcelHasil(d, foto.foto); } catch { setPesan({ t: 'Excel gagal dibuat - periksa koneksi.', galat: true }); } finally { setSibuk(''); } }}>
            <FileSpreadsheet size={15} /> <span className="hidden sm:inline">{sibuk === 'excel' ? 'Membuat…' : 'Excel'}</span>
          </button>
          <button type="button" onClick={() => void unduhPdf()} disabled={!!sibuk || !d.items.length}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-bold text-white disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, var(--merek-utama, #1d4ed8), var(--merek-utama-2, #1e40af))' }}>
            <FileDown size={15} /> {sibuk === 'pdf' ? 'Membuat PDF…' : 'Unduh PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
