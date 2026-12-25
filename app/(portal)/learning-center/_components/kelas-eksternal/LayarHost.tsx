'use client';

import { Pause } from 'lucide-react';
import { ConfirmDialog } from '@/components';
import { ModalPortal } from '@/components/dialog/ModalPortal';
import type { KelasEksternal } from '@/lib/kuis/kelas-eksternal';
import { Z } from '@/lib/tampilan/z-index';
import { PutaranMemuat } from '@/components/ui/LoadingScreen';
import { BilahSoal, LatarKuis } from '@/components/kuis-live/Tema';
import { LEBAR, TINGGI } from './host/layar-penuh';
import { KepalaHost } from './host/KepalaHost';
import { TahapLobi } from './host/TahapLobi';
import { TahapSiap } from './host/TahapSiap';
import { TahapSoal } from './host/TahapSoal';
import { TahapPapanSkor } from './host/TahapPapanSkor';
import { TahapSelesai } from './host/TahapSelesai';
import { KakiHost } from './host/KakiHost';
import { useLayarHost } from './host/useLayarHost';

export function LayarHost({ kelas, onTutup, onHasil }: { kelas: KelasEksternal; onTutup: () => void; onHasil: () => void }) {
  const {
    tema, galat, sibuk, qr, penuh, konfirmasi, setKonfirmasi, skala, berjalan, h, kini, dijeda, huruf, potong, tahap,
    waktuHabis, terakhir, aksi, akhiri, tutup, ulangSoal, mundur, dariAwal, keteranganOtomatis,
  } = useLayarHost({ kelas, onTutup });

  const isi = (
    <>
      <KepalaHost
        tema={tema} h={h} kelas={kelas} berjalan={berjalan} mundur={mundur} sibuk={sibuk} ulangSoal={ulangSoal}
        dariAwal={dariAwal} akhiri={akhiri} penuh={penuh} tutup={tutup}
      />

      {h && tahap !== 'lobi' && (
        <div className="px-6 pt-3 shrink-0">
          <BilahSoal indeks={h.indeks} total={h.total} selesai={tahap === 'selesai' || ((tahap === 'hasil' || tahap === 'papan') && terakhir)} />
        </div>
      )}
      {galat && <p className="mx-6 mt-3 rounded-xl bg-red-600/90 px-4 py-2 text-[14px] font-bold shrink-0">{galat}</p>}
      {dijeda && (
        <p className="mx-6 mt-3 self-center inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-[18px] font-black text-slate-900 shadow-lg shrink-0">
          <Pause size={18} fill="currentColor" />DIJEDA
        </p>
      )}

      <main className="flex-1 min-h-0 flex flex-col px-6 py-4">
        {!h && <span role="status" aria-label="Memuat" className="m-auto"><PutaranMemuat ukuran={48} warna="#fff" /></span>}

        {h && tahap === 'lobi' && (
          <TahapLobi
            skala={skala} qr={qr} kelas={kelas} h={h} sibuk={sibuk} aksi={aksi} setKonfirmasi={setKonfirmasi}
          />
        )}

        {h && tahap === 'siap' && (
          <TahapSiap h={h} huruf={huruf} kini={kini} />
        )}

        {h && (tahap === 'soal' || tahap === 'hasil') && h.soal && (
          <TahapSoal
            potong={potong} huruf={huruf} h={h} soal={h.soal} tahap={tahap} kini={kini} waktuHabis={waktuHabis} skala={skala}
          />
        )}

        {h && tahap === 'papan' && (
          <TahapPapanSkor h={h} />
        )}

        {h && tahap === 'selesai' && (
          <TahapSelesai h={h} skala={skala} />
        )}
      </main>

      {h && tahap !== 'lobi' && (
        <KakiHost
          keteranganOtomatis={keteranganOtomatis} berjalan={berjalan} dijeda={dijeda} sibuk={sibuk} aksi={aksi}
          tahap={tahap} onHasil={onHasil}
        />
      )}
    </>
  );

  return (
    <ModalPortal>
      <div className="fixed inset-0 overflow-hidden" style={{ zIndex: Z.layarHost }} role="dialog" aria-modal="true" aria-label={`Layar host ${kelas.judul}`}>
        <LatarKuis tema={tema} className="h-full">
          {skala ? (
            <div className="h-dvh w-full flex items-center justify-center overflow-hidden">
              <div className="shrink-0 flex flex-col" style={{ width: LEBAR, height: TINGGI, transform: `scale(${skala})` }}>{isi}</div>
            </div>
          ) : (
            <div className="h-dvh overflow-y-auto flex flex-col">{isi}</div>
          )}
        </LatarKuis>
        <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      </div>
    </ModalPortal>
  );
}
