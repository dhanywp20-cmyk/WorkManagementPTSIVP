'use client';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Merek } from '@/lib/merek/inti';
import { MEREK_BAWAAN } from '@/lib/merek/bawaan';
import { animasiMasuk } from '@/lib/merek/login';
import { LayarMasuk } from '../../../_kerangka/LayarMasuk';
import { SapaanMasuk } from '../../../_kerangka/SapaanMasuk';

const LAYAR = { laptop: { judul: 'Laptop', lebar: 1440, tinggi: 900 }, hp: { judul: 'HP', lebar: 390, tinggi: 844 } } as const;
const NAMA_CONTOH = 'Budi';
const abaikan = () => undefined;

function merekTerisi(form: Merek): Merek {
  const hasil = { ...MEREK_BAWAAN };
  for (const k of Object.keys(hasil) as (keyof Merek)[]) if (form[k]?.trim()) hasil[k] = form[k];
  return hasil;
}

export function PratinjauLogin({ form }: { form: Merek }) {
  const [layar, setLayar] = useState<keyof typeof LAYAR>('laptop');
  const [putar, setPutar] = useState(0);
  const [pamit, setPamit] = useState(false);
  const [lebarKotak, setLebarKotak] = useState(0);
  const kotak = useRef<HTMLDivElement>(null);
  const merek = useMemo(() => merekTerisi(form), [form]);
  const { lebar, tinggi } = LAYAR[layar];
  const skala = lebarKotak ? Math.min(lebarKotak / lebar, 420 / tinggi) : 0;

  useLayoutEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const amati = new ResizeObserver(([e]) => setLebarKotak(e.contentRect.width));
    amati.observe(el);
    return () => amati.disconnect();
  }, []);

  const lama = animasiMasuk(merek).milidetik;
  useEffect(() => {
    if (!putar) return;
    const a = window.setTimeout(() => setPamit(true), lama);
    const b = window.setTimeout(() => { setPutar(0); setPamit(false); }, lama + 800);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [putar]);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label="Ukuran pratinjau">
          {(Object.keys(LAYAR) as (keyof typeof LAYAR)[]).map(l => (
            <button key={l} type="button" aria-pressed={layar === l} onClick={() => setLayar(l)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold ${layar === l ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>{LAYAR[l].judul}</button>
          ))}
        </div>
        <button type="button" disabled={putar > 0 || lama === 0} onClick={() => setPutar(n => n + 1)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          {lama === 0 ? 'Animasi dimatikan' : 'Putar animasi masuk'}
        </button>
      </div>
      <div ref={kotak} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100" style={{ height: skala ? tinggi * skala : 260 }}>
        {skala > 0 && (
          <div inert aria-hidden="true" className="lm-pratinjau mx-auto overflow-hidden" style={{ width: lebar * skala, height: tinggi * skala }}>
            <div style={{ width: lebar, height: tinggi, transform: `scale(${skala})`, transformOrigin: '0 0', '--tinggi-login': `${tinggi}px`, '--vh-pratinjau': `${tinggi / 100}px` } as React.CSSProperties}>
              <LayarMasuk onMasuk={abaikan} onSelesai={abaikan} merekPratinjau={merek} />
            </div>
          </div>
        )}
      </div>
      {putar > 0 && <SapaanMasuk key={pamit ? 'pamit' : 'tampil'} mode={pamit ? 'pamit' : 'tampil'} nama={NAMA_CONTOH} merekPratinjau={merek} />}
    </div>
  );
}
