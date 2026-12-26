'use client';

export function PesanGagal({ bagian, adaData = true, onMuatUlang }: { bagian: string[]; adaData?: boolean; onMuatUlang: () => void }) {
  if (!bagian.length) return null;
  return (
    <div role="alert" className="flex items-center gap-3 flex-wrap rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 mb-3">
      <p className="flex-1 min-w-[220px] text-[13px] text-amber-900">
        <b>{adaData ? 'Sebagian data belum dapat dimuat:' : 'Data belum dapat dimuat:'}</b> {bagian.join(', ')}.
        {adaData && ' Bagian lain tetap menampilkan data terbaru.'}
      </p>
      <button type="button" onClick={onMuatUlang}
        className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-[12px] font-bold text-amber-800 hover:bg-amber-100">Muat ulang</button>
    </div>
  );
}
