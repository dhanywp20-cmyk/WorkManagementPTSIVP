'use client';
import { useMemo, useState } from 'react';
import { Printer, QrCode } from 'lucide-react';
import { Modal } from '@/components/dialog/Modal';
import type { DokChecklist } from '@/lib/checklist/barang';
import { daftarLabel, htmlLabel, MAKS_LABEL, UKURAN_LABEL, type UkuranLabel } from '@/lib/checklist/label-qr';
import { siapkanCetakHtml } from '@/lib/dokumen/lembar-cetak';
import { kelasInput, Segmen } from '../bersama/Ui';

const KUNCI = 'tools-team-label-qr';

export function TombolLabelQr({ d, kelas }: { d: DokChecklist; kelas: string }) {
  const [buka, setBuka] = useState(false);
  const [ukuran, setUkuran] = useState<UkuranLabel>(() => {
    try { const v = localStorage.getItem(KUNCI); return UKURAN_LABEL.some(u => u.v === v) ? (v as UkuranLabel) : 'a4-24'; } catch { return 'a4-24'; }
  });
  const [hanyaSn, setHanyaSn] = useState(false);
  const [ulangQty, setUlangQty] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const calon = useMemo(() => daftarLabel(d, { hanyaSn, ulangQty }), [d, hanyaSn, ulangQty]);
  const u = UKURAN_LABEL.find(x => x.v === ukuran)!;
  const lembar = u.kolom === 1 ? calon.length : Math.ceil(calon.length / (u.kolom * u.baris));
  const adaBarang = d.items.some(it => !it.grup && it.nama.trim());

  const cetak = async () => {
    setGalat('');
    const jendela = siapkanCetakHtml();
    setSibuk(true);
    try {
      const QR = (await import('qrcode')).default;
      const label = await Promise.all(calon.map(async c => ({ ...c, qr: await QR.toDataURL(c.teks, { margin: 0, width: 240, errorCorrectionLevel: 'M' }) })));
      jendela.isi(htmlLabel(label, ukuran, `Label QR ${d.nomor || d.judul || 'barang'}`));
      setBuka(false);
    } catch {
      jendela.batal();
      setGalat('Label gagal dibuat. Coba lagi atau kurangi jumlah label.');
    } finally { setSibuk(false); }
  };

  return (
    <>
      <button type="button" disabled={!adaBarang} onClick={() => setBuka(true)} className={kelas} title="Cetak stiker label QR untuk barang (scan = nama, SN, no. dokumen)">
        <QrCode size={15} /> Label QR
      </button>
      {buka && (
        <Modal buka onTutup={() => setBuka(false)} judul="Cetak label QR barang" ikon={<QrCode size={18} />}
          keterangan="Stiker untuk ditempel di barang / dus. Scan QR dengan kamera HP untuk melihat nama, spesifikasi, SN, no. dokumen & project."
          footer={
            <div className="flex w-full flex-wrap items-center gap-2">
              <span className="text-[12.5px] font-semibold text-slate-600">{calon.length} label · {lembar} {u.kolom === 1 ? 'stiker' : 'lembar A4'}</span>
              <button type="button" disabled={!calon.length || sibuk} onClick={() => void cetak()}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-[13px] font-bold text-white hover:bg-blue-800 disabled:opacity-60">
                <Printer size={15} /> {sibuk ? 'Menyiapkan…' : 'Cetak label'}
              </button>
            </div>
          }>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">Kertas / ukuran label</span>
              <select value={ukuran} className={kelasInput} onChange={e => {
                const v = e.target.value as UkuranLabel; setUkuran(v); try { localStorage.setItem(KUNCI, v); } catch { return; }
              }}>
                {UKURAN_LABEL.map(x => <option key={x.v} value={x.v}>{x.l}</option>)}
              </select>
            </label>
            <Segmen<'semua' | 'sn'> label="Barang yang dicetak" nilai={hanyaSn ? 'sn' : 'semua'} onUbah={v => setHanyaSn(v === 'sn')}
              opsi={[{ v: 'semua', l: 'Semua barang' }, { v: 'sn', l: 'Hanya yang ber-SN' }]} />
            <label className="flex items-start gap-2 text-[13px] text-slate-700 cursor-pointer">
              <input type="checkbox" checked={ulangQty} onChange={e => setUlangQty(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
              <span>Satu label per unit sesuai Qty (barang tanpa SN, maks 50 per barang) - mis. 10 pcs speaker → 10 stiker bernomor 1/10 … 10/10.</span>
            </label>
            {calon.length >= MAKS_LABEL && <p className="text-[12.5px] font-semibold text-amber-700">Dibatasi {MAKS_LABEL} label per cetak.</p>}
            {!calon.length && <p className="text-[12.5px] text-slate-500">Belum ada barang yang cocok - isi SN terlebih dahulu atau pilih &quot;Semua barang&quot;.</p>}
            {galat && <p role="alert" className="text-[12.5px] font-semibold text-rose-700">{galat}</p>}
          </div>
        </Modal>
      )}
    </>
  );
}
