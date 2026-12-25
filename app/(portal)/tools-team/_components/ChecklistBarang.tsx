'use client';
import { CheckCheck, FileSpreadsheet, Pencil, Search, Upload } from 'lucide-react';
import { ConfirmDialog } from '@/components/dialog/ConfirmDialog';
import { MAKS_ITEM } from '@/lib/checklist/barang';
import { Kartu, kelasInput, Nilai, Segmen } from './bersama/Ui';
import { BarisBarang, GRID_CEK } from './checklist-barang/BarisBarang';
import { FormTambah } from './checklist-barang/FormTambah';
import { PratinjauImpor } from './checklist-barang/PratinjauImpor';
import { TombolLabelQr } from './checklist-barang/LabelQr';
import { unduhTemplate } from './checklist-barang/berkas';
import { BilahFile } from './bersama/berkas/BilahFile';
import { DialogBerkas } from './bersama/berkas/DialogBerkas';
import type { Saring } from './checklist-barang/draf';
import { kelasTombol } from './checklist-barang/Isian';
import { KartuDokumen } from './checklist-barang/KartuDokumen';
import { KartuTandaTangan } from './checklist-barang/KartuTandaTangan';
import { BilahAksiChecklist } from './checklist-barang/BilahAksiChecklist';
import { useChecklistBarang } from './checklist-barang/useChecklistBarang';
const TERIMA = '.xlsx,.xls,.csv,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv';

export function ChecklistBarang() {
  const {
    d, setD, ubah, setUbah, cari, setCari, saring, setSaring, impor, setImpor, sibuk, setSibuk, pesan, setPesan,
    seret, setSeret, konfirmasi, setKonfirmasi, inputBerkas, berkas, foto, r, ganda, nomor, tampil, ubahDok,
    ubahItem, hapusItem, ubahPenanda, tambahItem, bacaBerkas, pakaiImpor, unduhPdf, sisaKeSesuai, kosongkanCek,
    mulaiBaru, dicek, persen,
  } = useChecklistBarang();

  return (
    <div className="space-y-4 pb-24">
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white border border-slate-200 px-3 py-2 print:hidden">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Berkas</span>
        <BilahFile b={berkas} />
      </div>
      <DialogBerkas b={berkas} />
      <KartuDokumen d={d} ubahDok={ubahDok} />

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

      <KartuTandaTangan d={d} ubahDok={ubahDok} ubahPenanda={ubahPenanda} setD={setD} />

      <BilahAksiChecklist
        dicek={dicek} r={r} d={d} kosongkanCek={kosongkanCek} mulaiBaru={mulaiBaru} sibuk={sibuk} setSibuk={setSibuk}
        foto={foto} setPesan={setPesan} unduhPdf={unduhPdf}
      />
    </div>
  );
}
