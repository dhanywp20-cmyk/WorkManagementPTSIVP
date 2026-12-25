'use client';
import type { ReferensiLED } from './useReferensiLED';

const kelasTombol = 'px-3 py-1.5 rounded-lg text-[12.5px] font-bold disabled:opacity-50';

export function BannerReferensi({ refLED, onBuka }: { refLED: ReferensiLED; onBuka: () => void }) {
  const { galatMuat, kembar, kirimKeTim, muat, perubahan, pesan, sibuk, status, tim } = refLED;
  if (status === 'galat') {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800 print:hidden">
        <span><b>Referensi tim belum bisa dimuat.</b> {galatMuat} Sementara memakai tabel bawaan.</span>
        <button type="button" onClick={() => void muat()} className={`${kelasTombol} border border-rose-300 bg-white hover:bg-rose-100`}>Coba lagi</button>
      </div>
    );
  }
  if (status !== 'siap' || !perubahan.total || !tim.bolehTambah) return null;
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900 print:hidden">
      <span>
        <b>{perubahan.total} perubahan referensi baru ada di perangkat ini.</b> Akun lain belum bisa melihatnya sampai dikirim ke tim.
        {kembar.length > 0 && <span className="block">{kembar.length} nama tercatat kembar. &quot;Selesaikan &amp; kirim&quot; menggabung yang spesifikasinya sama dan memberi tanda (misalnya ukuran) pada yang berbeda.</span>}
        {pesan?.galat && <span className="block font-semibold text-rose-700">{pesan.teks}</span>}
      </span>
      <span className="flex gap-2">
        <button type="button" onClick={onBuka} className={`${kelasTombol} border border-amber-300 bg-white hover:bg-amber-100`}>{kembar.length ? 'Lihat yang kembar' : 'Lihat'}</button>
        <button type="button" disabled={sibuk} onClick={() => void kirimKeTim(true)} className={`${kelasTombol} bg-blue-700 text-white hover:bg-blue-800`}>
          {sibuk ? 'Mengirim...' : kembar.length ? 'Selesaikan & kirim' : 'Kirim ke tim'}
        </button>
      </span>
    </div>
  );
}
