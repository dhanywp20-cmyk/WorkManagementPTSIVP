'use client';

import { formatPoin } from '@/components/kuis-live/Tema';

export function KeteranganPosisi({ posisi }: { posisi: { peringkat: number; jumlah: number; poin: number; atas: { nama: string; selisih: number } | null } }) {
  return (
    <div className="inline-block rounded-2xl bg-black/30 px-4 py-2.5">
      <p className="text-[16px] font-black">Peringkat {posisi.peringkat} dari {posisi.jumlah}</p>
      <p className="text-[13px] font-bold text-white/85">
        {posisi.atas
          ? <>{formatPoin(posisi.atas.selisih)} poin di belakang <span className="font-black text-white">{posisi.atas.nama}</span></>
          : posisi.poin > 0 ? 'Anda di peringkat pertama' : 'Skor diperbarui di soal berikutnya'}
      </p>
    </div>
  );
}
