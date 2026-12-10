'use client';
import { useMemo, useState } from 'react';
import { ConfirmDialog, type ConfirmState, Toast, useNotif } from '@/components/shared';
import { Modal } from '@/components/shared/Modal';
import { ArrowDown, ArrowUp, ArrowUpDown, GitCompare, Upload } from 'lucide-react';
import { type EntriPustaka, type JenisPustaka, teksDari } from '@/lib/pustaka';
import { MAKS_BANDING, MIN_BANDING, tampilBidang, tukarPilihan } from '@/lib/pustaka-banding';
import { FormEntri } from './FormEntri';
import { BandingPustaka } from './BandingPustaka';
import { ImporPustaka } from './ImporPustaka';
import { hapusEntri, usePustaka } from './usePustaka';
import { SaringPustaka } from './SaringPustaka';
import { HitungProyeksi } from './HitungProyeksi';
import { type Saring, SARING_KOSONG, saringEntri, type Urutan, urutBerikut, urutkanEntri } from '@/lib/pustaka-saring';

const tampil = (e: EntriPustaka, k: string, jenis: JenisPustaka) => tampilBidang(e, jenis.bidang.find(x => x.k === k)!);

export function DaftarPustaka({ jenis }: { jenis: JenisPustaka }) {
  const { entri, bolehAtur, memuat, gagal } = usePustaka(jenis.v);
  const [cari, setCari] = useState('');
  const [ubah, setUbah] = useState<EntriPustaka | null | 'baru'>(null);
  const [baca, setBaca] = useState<EntriPustaka | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const [pilih, setPilih] = useState<string[]>([]);
  const [banding, setBanding] = useState(false);
  const [impor, setImpor] = useState(false);
  const { notif, notify } = useNotif();
  const kolom = jenis.bidang.filter(b => b.kolom);
  const [milikSaya, setMilikSaya] = useState(false);
  const adaMilik = entri.some(e => e.bolehUbah) && entri.some(e => !e.bolehUbah);
  const [saring, setSaring] = useState<Saring>(SARING_KOSONG);
  const [urut, setUrut] = useState<Urutan>(null);
  const daftar = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const sumber = milikSaya && adaMilik ? entri.filter(e => e.bolehUbah) : entri;
    const cocok = q ? sumber.filter(e => `${e.nama} ${Object.values(e.data).join(' ')}`.toLowerCase().includes(q)) : sumber;
    return urutkanEntri(saringEntri(cocok, saring), jenis, urut);
  }, [entri, cari, milikSaya, adaMilik, saring, urut, jenis]);
  const kepala = (k: string, l: string) => {
    const aktif = urut?.k === k, Panah = !aktif ? ArrowUpDown : urut!.naik ? ArrowUp : ArrowDown;
    return (
      <th key={k} className="px-3 py-2 text-left whitespace-nowrap" aria-sort={aktif ? (urut!.naik ? 'ascending' : 'descending') : 'none'}>
        <button type="button" onClick={() => setUrut(u => urutBerikut(u, k))} className={`inline-flex items-center gap-1 font-semibold hover:text-slate-900 ${aktif ? 'text-blue-700' : ''}`}>
          {l} <Panah size={12} className={aktif ? '' : 'opacity-40'} />
        </button>
      </th>
    );
  };
  const hapus = (e: EntriPustaka) => setKonfirmasi({
    message: `Hapus "${e.nama}" dari Pustaka?`, danger: true, confirmLabel: 'Hapus',
    description: 'Kalkulator tidak bisa memilihnya lagi. Hasil hitung yang sudah dicetak tidak berubah.',
    onConfirm: async () => { setKonfirmasi(null); const h = await hapusEntri(e.id, jenis.v); if (h.ok) notify('success', `"${e.nama}" dihapus.`); else notify('error', h.alasan ?? 'Gagal menghapus.'); },
  });
  const artikel = jenis.kelompok === 'artikel';
  const terpilih = pilih.map(id => entri.find(e => e.id === id)).filter((e): e is EntriPustaka => !!e);
  return (
    <div className="space-y-3">
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      <div className="flex flex-wrap items-center gap-2">
        <input value={cari} onChange={e => setCari(e.target.value)} placeholder={`Cari ${jenis.l.toLowerCase()}…`} aria-label={`Cari ${jenis.l}`} title={jenis.ket}
          className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-base sm:text-sm" />
        {adaMilik && (
          <button type="button" onClick={() => setMilikSaya(v => !v)} aria-pressed={milikSaya} title="Tampilkan hanya entri yang Anda buat (yang bisa Anda ubah / hapus)"
            className={`px-3 py-2 rounded-xl border text-sm font-semibold ${milikSaya ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
            👤 Milik saya
          </button>
        )}
        {bolehAtur && !artikel && (
          <button type="button" onClick={() => setImpor(true)} title="Tambah / perbarui banyak entri sekaligus dari file Excel"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Upload size={15} /> Impor Excel
          </button>
        )}
        {bolehAtur && (
          <button type="button" onClick={() => setUbah('baru')} className="px-3.5 py-2 rounded-xl bg-blue-700 text-white text-sm font-bold hover:bg-blue-800">
            + Tambah {artikel ? 'artikel' : jenis.l.toLowerCase()}
          </button>
        )}
      </div>
      <Toast notif={notif} />
      {!artikel && <SaringPustaka jenis={jenis} s={saring} onUbah={setSaring} jumlah={daftar.length} total={entri.length} />}
      {!artikel && entri.length >= MIN_BANDING && (
        <div className={`flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-[12.5px] ${terpilih.length ? 'border-blue-200 bg-blue-50 text-blue-900' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
          <GitCompare size={15} className="shrink-0" />
          <span className="font-semibold">{terpilih.length ? `${terpilih.length} dipilih (maks ${MAKS_BANDING})` : `Centang ${MIN_BANDING}-${MAKS_BANDING} entri untuk dibandingkan berdampingan.`}</span>
          {terpilih.length > 0 && (
            <div className="ml-auto flex gap-1.5">
              <button type="button" onClick={() => setPilih([])} className="px-2.5 py-1.5 rounded-lg text-[12px] font-bold text-slate-600 hover:bg-white">Batal</button>
              <button type="button" disabled={terpilih.length < MIN_BANDING} onClick={() => setBanding(true)}
                className="px-3 py-1.5 rounded-lg bg-blue-700 text-[12px] font-bold text-white hover:bg-blue-800 disabled:opacity-50">Bandingkan</button>
            </div>
          )}
        </div>
      )}
      {memuat ? <p className="text-sm text-slate-500 py-6 text-center">Memuat…</p>
        : gagal ? <p className="text-sm text-rose-700 py-6 text-center">Pustaka tidak bisa dimuat - kalkulator memakai nilai bawaan.</p>
        : !daftar.length ? <p className="text-sm text-slate-500 py-6 text-center">{cari || entri.length ? 'Tidak ada yang cocok.' : 'Belum ada isi.'}</p>
        : artikel ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {daftar.map(e => (
              <div key={e.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                <button type="button" onClick={() => setBaca(e)} className="text-left w-full">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700">{tampil(e, 'kategori', jenis)}</span>
                  <span className="block text-[14px] font-bold text-slate-900 mt-0.5">{e.nama}</span>
                  <span className="block text-[12.5px] text-slate-600 mt-1 leading-snug">{teksDari(e, 'ringkas')}</span>
                </button>
                {e.bolehUbah && (
                  <div className="flex gap-1.5 mt-2">
                    <button type="button" onClick={() => setUbah(e)} className="px-2 py-1 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50">Ubah</button>
                    <button type="button" onClick={() => hapus(e)} className="px-2 py-1 rounded-lg border border-rose-200 text-[11.5px] font-semibold text-rose-700 hover:bg-rose-50">Hapus</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-[12.5px]">
              <thead className="bg-slate-50 text-slate-600"><tr>
                {entri.length >= MIN_BANDING && <th className="w-9 px-3 py-2"><span className="sr-only">Pilih untuk dibandingkan</span></th>}
                {kepala('nama', 'Nama')}
                {kolom.map(b => kepala(b.k, b.l))}
                <th className="px-3 py-2 text-left">Diubah</th>
                {bolehAtur && <th className="px-3 py-2" />}
              </tr></thead>
              <tbody>{daftar.map(e => (
                <tr key={e.id} className={`border-t border-slate-100 align-top ${pilih.includes(e.id) ? 'bg-blue-50/60' : ''}`}>
                  {entri.length >= MIN_BANDING && (
                    <td className="px-3 py-2">
                      <input type="checkbox" checked={pilih.includes(e.id)} onChange={() => setPilih(p => tukarPilihan(p, e.id))}
                        disabled={!pilih.includes(e.id) && pilih.length >= MAKS_BANDING} aria-label={`Pilih ${e.nama} untuk dibandingkan`}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 disabled:opacity-40" />
                    </td>
                  )}
                  <td className="px-3 py-2 font-semibold text-slate-800">
                    <span className="flex items-start justify-between gap-2">{e.nama}{jenis.v === 'proyektor' && <HitungProyeksi e={e} />}</span>
                    {teksDari(e, 'catatan') && <span className="block text-[11.5px] font-normal text-slate-500">{teksDari(e, 'catatan')}</span>}
                  </td>
                  {kolom.map(b => <td key={b.k} className="px-3 py-2 tabular-nums whitespace-nowrap">{tampil(e, b.k, jenis)}</td>)}
                  <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{e.diubah_oleh_nama ?? '—'}</td>
                  {bolehAtur && (
                    <td className="px-3 py-2 whitespace-nowrap text-right">
                      {e.bolehUbah && <>
                        <button type="button" onClick={() => setUbah(e)} className="px-2 py-1 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50">Ubah</button>{' '}
                        <button type="button" onClick={() => hapus(e)} className="px-2 py-1 rounded-lg border border-rose-200 text-[11.5px] font-semibold text-rose-700 hover:bg-rose-50">Hapus</button>
                      </>}
                    </td>
                  )}
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      {banding && terpilih.length >= MIN_BANDING && (
        <BandingPustaka jenis={jenis} entri={terpilih} lepas={id => setPilih(p => p.filter(x => x !== id))} onTutup={() => setBanding(false)} />
      )}
      {impor && <ImporPustaka jenis={jenis} ada={entri} onTutup={() => setImpor(false)} onSelesai={t => { setImpor(false); notify('success', `Impor selesai: ${t}`); }} />}
      {ubah && <FormEntri jenis={jenis} entri={ubah === 'baru' ? null : ubah} onTutup={() => setUbah(null)} />}
      {baca && (
        <Modal buka onTutup={() => setBaca(null)} ukuran="lg" judul={baca.nama} keterangan={teksDari(baca, 'ringkas')}>
          <div className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-800">{teksDari(baca, 'isi')}</div>
          {teksDari(baca, 'sumber') && <p className="mt-4 text-[12px] text-slate-500">Sumber: {teksDari(baca, 'sumber')}</p>}
          <p className="mt-1 text-[11.5px] text-slate-400">Terakhir diubah: {baca.diubah_oleh_nama ?? '—'}</p>
        </Modal>
      )}
    </div>
  );
}
