'use client';
import { Ikon } from '@/components/shared/Ikon';
import { AturObjek } from './AturObjek';
import { AturDisplay } from './benda/AturDisplay';
import { AturRak } from './benda/AturRak';
import { AturLampu } from './benda/AturLampu';
import { AturAudio } from './benda/AturAudio';
import { AturFurnitur } from './benda/AturFurnitur';
import { AturKonferensi } from './benda/AturKonferensi';
import { AturBidang } from './benda/AturBidang';
import { AturProyektor } from './benda/AturProyektor';
import { AturPerangkat } from './benda/AturPerangkat';
import { AturKabel } from './benda/AturKabel';
import { AturTeks } from './benda/AturTeks';
import { AturOrang } from './benda/AturOrang';
import { BagianUmum } from './benda/BagianUmum';
import { SimpanObjekSaya } from './benda/SimpanObjekSaya';
import { DariPustaka } from './benda/DariPustaka';
import { useKonteksAtur, type PropsPanelBenda } from './benda/konteks';
import { Bagian, BilahTabAtur, PenyediaTab, type TabAtur, useTabAtur } from './benda/TabAtur';
import { TANPA_KABEL } from './benda/AturKabel';

export function PanelBenda({ b, plafon, batas, onUbah, onGambar, onTutup, ekstra, onSimpanProduk, onSimpanObjek, adaFoto = false, onGambarObjek, semua, ruang, onLihatPlafon }: PropsPanelBenda) {
  const c = useKonteksAtur({ b, plafon, batas, onUbah, onGambar, onTutup, ekstra, onSimpanProduk, onSimpanObjek, adaFoto, onGambarObjek, semua, ruang, onLihatPlafon });
  const { label, set } = c;
  const tersedia: TabAtur[] = ['produk', 'posisi', ...(b.jenis === 'proyektor' ? ['lensa' as const] : []), 'tampilan', ...(TANPA_KABEL.includes(b.jenis) ? [] : ['kabel' as const])];
  const t = useTabAtur(tersedia);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-100">
        <p className="text-[13px] font-bold text-slate-900 truncate">Atur: {b.nama}</p>
        <button type="button" onClick={onTutup} aria-label="Tutup panel" className="w-8 h-8 grid place-items-center rounded-lg text-slate-600 hover:bg-slate-100">
          <Ikon nama="❌" ukuran={16} />
        </button>
      </div>
      <div className="px-3 pt-2.5 pb-2 border-b border-slate-100"><BilahTabAtur {...t} /></div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <PenyediaTab tab={t.tab}>
        <Bagian tab="produk">
        <label className="block">
          <span className={label}>Nama</span>
          <input value={b.nama} onChange={e => set({ nama: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base sm:text-sm" />
        </label>

        <DariPustaka c={c} />

        <AturDisplay c={c} />
        <AturRak c={c} />
        <AturLampu c={c} />
        <AturAudio c={c} />
        <AturFurnitur c={c} />
        <AturKonferensi c={c} />
        <AturBidang c={c} />
        <AturPerangkat c={c} />
        <AturTeks c={c} />
        <AturOrang c={c} />
        {(b.jenis === 'model' || b.jenis === 'objek') && <AturObjek b={b} set={set} adaFoto={adaFoto} onGambarBaru={() => onGambarObjek?.()} />}
        </Bagian>
        <AturProyektor c={c} />
        <Bagian tab="lensa">{ekstra}</Bagian>
        <Bagian tab="kabel"><AturKabel c={c} /></Bagian>

        <BagianUmum c={c} />
        <Bagian tab="produk"><SimpanObjekSaya c={c} /></Bagian>
        </PenyediaTab>
      </div>
    </div>
  );
}

