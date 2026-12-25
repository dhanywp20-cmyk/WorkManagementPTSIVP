'use client';
import { Plus, Trash2 } from 'lucide-react';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { Angka, Catatan, f, Kartu, kelasInput, Nilai, Pilih, Segmen, TombolSalin } from '../bersama/Ui';
import { aksiLembar, lembarAV } from './lembar';
import { hitungKonduit, type IsianKonduit, type KabelKonduit, PIPA_EMT } from '@/lib/av/perangkat/konduit';

const AWAL: IsianKonduit = {
  jenis: 'pipa', pipa: '1', dalamManual: 20, lebarTray: 100, tinggiTray: 50, batasTray: 40,
  kabel: [{ id: 'k1', nama: 'Kabel UTP', od: 6.2, qty: 4 }, { id: 'k2', nama: 'Kabel speaker 2 × 1,5 mm²', od: 7, qty: 1 }],
};
const CATATAN = 'Batas isi pipa menurut NEC Chapter 9 Tabel 1: 1 kabel 53%, 2 kabel 31%, 3 kabel atau lebih 40% dari luas penampang dalam. '
  + 'Ø dalam EMT dari NEC Chapter 9 Tabel 4. Untuk pipa PVC / HDPE, isi Ø dalam dari datasheet pipa (pilih "Ø dalam manual"). '
  + 'Diameter luar (OD) kabel bervariasi per merek: isi dari datasheet kabel yang dipakai. Radius tekuk minimal kabel UTP = 4 × OD (ANSI/TIA-568). '
  + 'Total tekukan antar titik tarik maksimal 360° (NEC 358.26). Tray: batas isi mengikuti spesifikasi proyek.';
const idBaru = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const persen = (n: number) => `${f(n * 100, 1)}%`;

export function KalkulatorKonduit() {
  const [isi, setIsi] = useIsi<IsianKonduit>('konduit.isian', AWAL);
  const ubah = (x: Partial<IsianKonduit>) => setIsi(v => ({ ...v, ...x }));
  const ubahKabel = (id: string, x: Partial<KabelKonduit>) => setIsi(v => ({ ...v, kabel: v.kabel.map(k => (k.id === id ? { ...k, ...x } : k)) }));
  const h = hitungKonduit(isi);
  const tray = isi.jenis === 'tray';
  const namaJalur = tray ? `Tray ${f(isi.lebarTray, 0)} × ${f(isi.tinggiTray, 0)} mm` : isi.pipa === 'manual' ? `Pipa Ø dalam ${f(isi.dalamManual, 1)} mm` : PIPA_EMT.find(p => p.v === isi.pipa)?.l ?? '-';
  const status = h.luasJalur ? (h.aman ? 'Aman' : 'Terlalu penuh') : 'Isi ukuran jalur';
  const ringkas = () => [
    '*Isi Pipa / Tray Kabel*', namaJalur,
    ...isi.kabel.filter(k => k.od > 0 && k.qty > 0).map(k => `- ${k.nama || 'Kabel'}: ${f(k.qty, 0)} × Ø${f(k.od, 1)} mm`),
    `Isi ${persen(h.isi)} dari batas ${persen(h.batas)} → ${status}`,
    ...(!tray && h.saranPipa ? [`Pipa EMT terkecil yang cukup: ${h.saranPipa.v}"`] : []),
    `Radius tekuk minimal (UTP): ${f(h.radiusTekuk, 0)} mm`,
  ].join('\n');
  const lembar = () => lembarAV('Isi Pipa / Tray Kabel',
    [['Jalur', namaJalur], ['Jumlah kabel', f(h.jumlah, 0)], ['OD terbesar', `${f(h.odMaks, 1)} mm`]],
    [['Luas kabel', `${f(h.luasKabel, 0)} mm²`], ['Luas jalur', `${f(h.luasJalur, 0)} mm²`], ['Isi / batas', `${persen(h.isi)} / ${persen(h.batas)}`, true], ['Status', status, true],
      ...(!tray ? [['Saran EMT terkecil', h.saranPipa ? `${h.saranPipa.v}"` : 'lebih besar dari 4"'] as [string, string]] : []), ['Radius tekuk minimal', `${f(h.radiusTekuk, 0)} mm`]],
    CATATAN,
    [{ judul: 'Daftar kabel', jenis: 'tabel', kepala: ['Kabel', 'OD (mm)', 'Qty', 'Luas (mm²)'], rataKanan: [1, 2, 3],
      isi: isi.kabel.filter(k => k.od > 0 && k.qty > 0).map(k => [k.nama || 'Kabel', f(k.od, 1), f(k.qty, 0), f((Math.PI * k.od * k.od / 4) * Math.floor(k.qty), 0)]) }]);
  const lebarBar = Math.min(100, h.batas ? (h.isi / h.batas) * 100 : 0);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-start">
      <div className="space-y-4 min-w-0">
        <Kartu judul="Jalur kabel">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><Segmen label="Jenis" nilai={isi.jenis} onUbah={v => ubah({ jenis: v })} opsi={[{ v: 'pipa', l: 'Pipa / konduit' }, { v: 'tray', l: 'Kabel tray' }]} /></div>
            {tray ? (
              <>
                <Angka label="Lebar tray" satuan="mm" nilai={isi.lebarTray} onUbah={v => ubah({ lebarTray: v })} />
                <Angka label="Tinggi isi tray" satuan="mm" nilai={isi.tinggiTray} onUbah={v => ubah({ tinggiTray: v })} bantuan="Tinggi dinding tray yang boleh terisi kabel." />
                <Angka label="Batas isi" satuan="%" nilai={isi.batasTray} onUbah={v => ubah({ batasTray: v })} bantuan="Ikuti spesifikasi proyek; umumnya 40 - 50%." />
              </>
            ) : (
              <>
                <Pilih label="Ukuran pipa" nilai={isi.pipa} onUbah={v => ubah({ pipa: v })} opsi={[...PIPA_EMT.map(p => ({ v: p.v as string, l: p.l })), { v: 'manual', l: 'Ø dalam manual (PVC / HDPE / lain)' }]} />
                {isi.pipa === 'manual' && <Angka label="Ø dalam pipa" satuan="mm" nilai={isi.dalamManual} onUbah={v => ubah({ dalamManual: v })} bantuan="Dari datasheet pipa, bukan ukuran nominal." />}
              </>
            )}
          </div>
        </Kartu>
        <Kartu judul="Kabel di dalamnya" aksi={
          <button type="button" onClick={() => setIsi(v => ({ ...v, kabel: [...v.kabel, { id: idBaru(), nama: '', od: 6, qty: 1 }] }))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] font-bold text-slate-700 hover:bg-slate-50">
            <Plus size={14} aria-hidden="true" />Tambah kabel
          </button>}>
          <ul className="space-y-2">
            {isi.kabel.map(k => (
              <li key={k.id} className="grid grid-cols-[minmax(0,1fr)_88px_72px_36px] gap-2 items-center">
                <input aria-label="Nama kabel" placeholder="Nama kabel" value={k.nama} onChange={e => ubahKabel(k.id, { nama: e.target.value })} className={kelasInput} />
                <input type="number" inputMode="decimal" min={0} step="any" aria-label={`OD ${k.nama || 'kabel'} (mm)`} title="Diameter luar (mm)" value={k.od || ''}
                  onChange={e => ubahKabel(k.id, { od: Math.max(0, parseFloat(e.target.value.replace(',', '.')) || 0) })} className={kelasInput} placeholder="OD mm" />
                <input type="number" inputMode="numeric" min={0} step={1} aria-label={`Jumlah ${k.nama || 'kabel'}`} title="Jumlah" value={k.qty || ''}
                  onChange={e => ubahKabel(k.id, { qty: Math.max(0, Math.floor(parseFloat(e.target.value) || 0)) })} className={kelasInput} placeholder="Qty" />
                <button type="button" aria-label={`Hapus ${k.nama || 'kabel'}`} title="Hapus" onClick={() => setIsi(v => ({ ...v, kabel: v.kabel.filter(x => x.id !== k.id) }))}
                  className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11.5px] text-slate-500">Kolom: nama · diameter luar (mm, dari datasheet) · jumlah.</p>
        </Kartu>
      </div>
      <div className="lg:sticky lg:top-24">
        <Kartu judul="Hasil" aksi={<TombolSalin teks={ringkas} {...aksiLembar(lembar, 'Isi Pipa Tray Kabel')} />}>
          <div className="mb-3">
            <div className="flex justify-between text-[12px] font-semibold text-slate-600"><span>Isi {persen(h.isi)}</span><span>batas {persen(h.batas)}</span></div>
            <div className="mt-1 h-3 rounded-full bg-slate-100 overflow-hidden" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lebarBar)} aria-label="Isi terhadap batas">
              <div className={`h-full rounded-full ${h.aman ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${lebarBar}%` }} />
            </div>
          </div>
          <div className="kisi-nilai">
            <Nilai label="Status" nilai={status} nada={h.luasJalur ? (h.aman ? 'baik' : 'buruk') : 'awas'} ket={`${f(h.jumlah, 0)} kabel · ${f(h.luasKabel, 0)} mm²`} />
            {!tray && <Nilai label="EMT terkecil yang cukup" nilai={h.saranPipa ? `${h.saranPipa.v}"` : '> 4"'} ket={h.saranPipa ? `Ø dalam ${f(h.saranPipa.d, 1)} mm` : 'pakai tray / bagi ke beberapa pipa'} />}
            <Nilai label="Radius tekuk min." nilai={f(h.radiusTekuk, 0)} satuan="mm" ket="UTP: 4 × OD terbesar" />
            {!tray && h.dalam > 0 && h.odMaks >= h.dalam && <Nilai label="Peringatan" nilai="Kabel tidak masuk" nada="buruk" ket="OD kabel ≥ Ø dalam pipa" />}
          </div>
          <Catatan>{CATATAN}</Catatan>
        </Kartu>
      </div>
    </div>
  );
}
