'use client';
import { useState } from 'react';
import { ClipboardCheck, Workflow } from 'lucide-react';
import { type AlatTujuan, type BarangKirim, kirimKeAlat } from './antar-alat';
import { alatAvBoleh } from '@/lib/lisensi/klien';

const kelas = 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800';

export function KirimAlat({ sumber, project, checklist, sld }: {
  sumber: string; project?: string; checklist?: () => BarangKirim[]; sld?: () => BarangKirim[];
}) {
  const [pesan, setPesan] = useState('');
  const kirim = (alat: AlatTujuan, barang: () => BarangKirim[]) => {
    setPesan(kirimKeAlat(alat, { sumber, project, barang: barang() }) ? '' : 'Belum ada barang untuk dikirim.');
  };
  const keSld = !!sld && alatAvBoleh('sld'), keCek = !!checklist && alatAvBoleh('cekbarang');
  if (!keSld && !keCek) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 print:hidden">
      <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">Lanjutkan ke</span>
      {keSld && sld && (
        <button type="button" onClick={() => kirim('sld', sld)} className={kelas} title="Tambahkan perangkat aktif ke diagram Single Line Diagram">
          <Workflow size={15} /> Tambahkan ke SLD
        </button>
      )}
      {keCek && checklist && (
        <button type="button" onClick={() => kirim('cekbarang', checklist)} className={kelas} title="Jadikan daftar cek barang datang: qty diterima, serial number & foto">
          <ClipboardCheck size={15} /> Buat Checklist Barang
        </button>
      )}
      {pesan && <span role="status" className="text-[12px] font-semibold text-amber-700">{pesan}</span>}
    </div>
  );
}
