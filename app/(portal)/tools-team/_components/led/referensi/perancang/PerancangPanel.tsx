'use client';
import { useState } from 'react';
import { ListOrdered, Redo2, Undo2 } from 'lucide-react';
import { ConfirmDialog, type ConfirmState } from '@/components/dialog/ConfirmDialog';
import { Ikon } from '@/components/ui/Ikon';
import { Modal, TombolModal } from '@/components/dialog/Modal';
import type { Hardware } from '@/lib/av/hitung/inti';
import { PANEL_CONTROLLER, panelUntuk } from '@/lib/av/led/panel-controller';
import { dariPanelResmi, MAKS_RAK, type PanelRancangan, rancanganAwal } from '@/lib/av/led/panel-rancangan';
import { sel } from '../Komponen';
import { KanvasPanel, tombolPanel } from './KanvasPanel';
import { PaletPort } from './PaletPort';
import { SifatPort } from './SifatPort';
import { usePerancang } from './usePerancang';

const kelas = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40';

function panelAwal(h: Hardware): PanelRancangan {
  if (h.panel) return h.panel;
  const resmi = panelUntuk(h.nama);
  return resmi ? dariPanelResmi(resmi) : rancanganAwal(h.port);
}

export function PerancangPanel({ hw, contoh, onTutup, onPakai, onHapus }: {
  hw: Hardware; contoh: Hardware[]; onTutup: () => void; onPakai: (p: PanelRancangan, lan: number) => void; onHapus: () => void;
}) {
  const [awal] = useState(() => panelAwal(hw));
  const a = usePerancang(awal);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const tanpaLan = hw.port > 0 && a.lan === 0;
  const siap = a.panel.port.length > 0 && !tanpaLan;
  const keluar = () => {
    if (!a.berubah) { onTutup(); return; }
    setKonfirmasi({ message: 'Tutup tanpa memakai rancangan ini?', description: 'Susunan colokan yang baru saja Anda buat akan hilang.', danger: true, confirmLabel: 'Tutup', onConfirm: () => { setKonfirmasi(null); onTutup(); } });
  };
  const mulaiDari = (v: string) => {
    if (v === 'kosong') a.ganti({ rak: a.panel.rak, port: [] });
    else if (v === 'lan') a.ganti(rancanganAwal(hw.port));
    else if (v.startsWith('r:')) { const p = PANEL_CONTROLLER.find(x => x.model === v.slice(2)); if (p) a.ganti(dariPanelResmi(p)); }
    else { const p = contoh[Number(v.slice(2))]?.panel; if (p) a.ganti(p); }
  };
  const keterangan = tanpaLan ? 'Belum ada colokan LAN LED. Tambahkan terlebih dahulu supaya port yang terpakai bisa diberi warna.'
    : a.lan !== hw.port ? `Ada ${a.lan} port LAN LED. Kolom Port LAN ikut berubah dari ${hw.port} menjadi ${a.lan}.` : `${a.lan} port LAN LED, sama dengan kolom Port LAN.`;
  return (
    <>
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      <Modal buka onTutup={keluar} ukuran="penuh" tutupDiLuar={false} ikon={<Ikon nama="🎨" ukuran={18} />} judul={`Gambar panel belakang ${hw.nama}`}
        keterangan="Susun colokannya seperti di alat aslinya. Gambar ini dipakai di Screen Connection, PDF, dan ZIP."
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <p role="status" className={`text-[12px] ${tanpaLan ? 'font-semibold text-rose-700' : a.lan !== hw.port ? 'font-semibold text-amber-800' : 'text-slate-600'}`}>{keterangan}</p>
            <div className="flex flex-wrap items-center gap-2">
              {hw.panel && (
                <TombolModal onClick={() => setKonfirmasi({ message: `Hapus gambar panel ${hw.nama}?`, description: 'Screen Connection kembali memakai gambar bawaan.', danger: true, confirmLabel: 'Hapus',
                  onConfirm: () => { setKonfirmasi(null); onHapus(); } })}>Hapus gambar</TombolModal>
              )}
              <TombolModal onClick={keluar}>Batal</TombolModal>
              <TombolModal jenis="utama" disabled={!siap} onClick={() => onPakai(a.panel, a.lan)}>Pakai gambar ini</TombolModal>
            </div>
          </div>
        }>
        <div className="space-y-3" onKeyDown={e => tombolPanel(a, e)}>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">Mulai dari
              <select value="" onChange={e => mulaiDari(e.target.value)} className={`${sel} w-52`}>
                <option value="" disabled>Pilih contoh...</option>
                <option value="kosong">Panel kosong</option>
                {hw.port > 0 && <option value="lan">{hw.port} port LAN saja</option>}
                {contoh.some(c => c.panel) && <optgroup label="Buatan tim">{contoh.map((c, i) => c.panel && <option key={i} value={`t:${i}`}>{c.nama}</option>)}</optgroup>}
                <optgroup label="Tipe resmi">{PANEL_CONTROLLER.map(p => <option key={p.model} value={`r:${p.model}`}>{p.model}</option>)}</optgroup>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">Tinggi panel
              <select value={a.panel.rak} onChange={e => a.ubahRak(Number(e.target.value))} className={sel}>
                {Array.from({ length: MAKS_RAK }, (_, n) => <option key={n} value={n + 1}>{n + 1}U</option>)}
              </select>
            </label>
            <button type="button" onClick={a.undo} disabled={!a.bisaUndo} className={kelas}><Undo2 size={14} /> Urungkan</button>
            <button type="button" onClick={a.redo} disabled={!a.bisaRedo} className={kelas}><Redo2 size={14} /> Ulangi</button>
            <button type="button" onClick={a.urutkan} disabled={a.lan < 2} title="Nomori port LAN dari kiri ke kanan, atas ke bawah" className={kelas}><ListOrdered size={14} /> Urutkan nomor LAN</button>
          </div>
          <KanvasPanel a={a} />
          <SifatPort a={a} />
          <p role="alert" className="min-h-[18px] text-[12px] font-semibold text-rose-700">
            {a.pesan || (a.tumpuk.size > 0 && `${a.tumpuk.size} colokan saling menumpuk (ditandai merah). Geser supaya terbaca.`)}
          </p>
          <PaletPort onTambah={a.tambah} />
        </div>
      </Modal>
    </>
  );
}
