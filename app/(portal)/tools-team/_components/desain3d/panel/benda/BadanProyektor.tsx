'use client';
import { Angka, Catatan, Pilih } from '../../../bersama/ui';
import { type Benda, lensaDatar, pasangBadan, SISI_VENT, type SisiVent, tonjolLensa } from '../../inti';
import type { KonteksAtur } from './konteks';

const OPSI_VENT: { v: SisiVent | ''; l: string }[] = [{ v: '', l: 'Belum diisi' }, ...SISI_VENT];

export function BadanProyektor({ c }: { c: KonteksAtur }) {
  const { b, onUbah, plafon, label, mm } = c;
  const ubah = (x: Partial<Benda>) => onUbah(pasangBadan(b, x, plafon));
  const [lx, ly] = lensaDatar(b);
  return (
    <div className="space-y-2">
      <span className={label}>Badan proyektor · lensa & kipas</span>
      {b.sumberBadan
        ? <Catatan>Dimensi badan {mm(b.w)} × {mm(b.h)} × {mm(b.d)} mm (W × H × D, tanpa tonjolan) dari {b.sumberBadan}.</Catatan>
        : (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11.5px] leading-snug text-amber-800">
            Dimensi badan masih bawaan - pilih model di tab Lensa (Panasonic / Epson terisi otomatis dari kalkulator) atau isi Ukuran produk dari specsheet.
            Vivitek tidak menyertakan dimensi di simulatornya.
          </p>
        )}
      <div className="grid grid-cols-3 gap-2">
        <Angka label="Lensa dari tengah (mm)" nilai={mm(lx)} step={1} min={-mm(b.w / 2)}
          onUbah={v => Math.abs(v) <= mm(b.w / 2) && ubah({ lensaGeserX: v / 1000 })} />
        <Angka label="Tinggi lensa (mm)" nilai={mm(ly)} step={1} onUbah={v => v >= 0 && v <= mm(b.h) && ubah({ lensaTinggi: v / 1000 })} />
        <Angka label="Tonjolan lensa (mm)" nilai={mm(tonjolLensa(b))} step={1} onUbah={v => v >= 0 && v <= 1000 && ubah({ lensaMaju: v / 1000 })} />
      </div>
      <Catatan>
        Dari gambar dimensi specsheet: lensa dari tengah = jarak sumbu lensa ke tengah lebar badan dilihat dari depan (+ kanan, − kiri); tinggi lensa = dari dasar badan
        saat tegak di meja; tonjolan = ujung lensa dari muka badan. Badan tetap di bracket / meja; titik lensa, sinar & gambar ikut posisi lensa asli.
      </Catatan>
      <div className="grid grid-cols-2 gap-2">
        <Pilih label="Exhaust (udara panas keluar)" nilai={b.ventBuang ?? ''} opsi={OPSI_VENT} onUbah={v => onUbah({ ...b, ventBuang: v || undefined })} />
        <Pilih label="Intake (udara masuk)" nilai={b.ventMasuk ?? ''} opsi={OPSI_VENT} onUbah={v => onUbah({ ...b, ventMasuk: v || undefined })} />
      </div>
      <Catatan>Sisi dilihat dari depan proyektor (menghadap lensa). Tampil sebagai panah di mode 2D (merah = exhaust, biru = intake) dan kisi di model 3D.</Catatan>
    </div>
  );
}
