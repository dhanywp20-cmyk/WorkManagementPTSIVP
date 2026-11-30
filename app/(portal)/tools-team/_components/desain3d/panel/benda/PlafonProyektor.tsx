'use client';
import { f } from '../../../bersama/ui';
import { type Benda, keDunia, LABEL_PLAFON, lensaProyektor, letakDiPlafon, type LetakModul, type Ruang } from '../../inti';

const cm = (m: number) => Math.round(m * 100);
const KELAS_TOMBOL = 'shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50';

const teksModul = (l: LetakModul, dari: string) => `ke-${l.ke} dari ${dari} (dari ${l.jumlah})`;

export function PlafonProyektor({ b, ruang, onTanam, onPusatkan, onLihat }: {
  b: Benda; ruang: Ruang | null;
  onTanam: (yLensa: number) => void; onPusatkan: (x: number, z: number) => void; onLihat?: () => void;
}) {
  const lp = ruang && b.pasangProyektor !== 'meja' ? letakDiPlafon(b, ruang) : null;
  if (!lp || !ruang?.modelPlafon) return null;
  const [, ly] = keDunia(b, lensaProyektor(b)), g = lp.grid;
  const jarak = g ? [[g.x.keRangka, 'X'], [g.z.keRangka, 'Z']].filter(([v]) => v !== null).map(([v, s]) => `${cm(v as number)} cm ke rangka ${s}`) : [];
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Plafon {LABEL_PLAFON[ruang.modelPlafon.jenis].toLowerCase()} · {f(lp.t, 2)} m</p>
        {onLihat && <button type="button" onClick={onLihat} className={KELAS_TOMBOL}>Lihat dari bawah</button>}
      </div>
      {lp.tembus ? (
        <p className="text-[12px] leading-snug text-slate-700 tabular-nums">
          Badan masuk plafon, hanya lensa yang terlihat. Bukaan plafon <b>{cm(lp.bukaan.w)} × {cm(lp.bukaan.d)} cm</b> (badan + celah 3 cm tiap sisi).
        </p>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] leading-snug text-slate-700 tabular-nums">Lensa {f(lp.t - ly, 2)} m di bawah plafon.</p>
          <button type="button" onClick={() => onTanam(lp.t - 0.03)} className={KELAS_TOMBOL}>Tanam di plafon</button>
        </div>
      )}
      {g && (
        <>
          <p className="text-[12px] leading-snug text-slate-700 tabular-nums">
            Tengah badan di modul {teksModul(g.x, 'kiri')}, {teksModul(g.z, 'depan')}
            {jarak.length ? ` - ${jarak.join(', ')}` : ''}.
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className={`text-[12px] leading-snug ${g.muat ? 'text-emerald-700' : 'text-amber-700'}`}>
              {g.muat ? `Bukaan muat dalam satu modul ${cm(g.modul.mx)} × ${cm(g.modul.mz)} cm.` : 'Bukaan melintasi rangka T - rangka perlu dipotong & diberi penguat.'}
            </p>
            <button type="button" onClick={() => onPusatkan(g.tengah.x, g.tengah.z)} className={KELAS_TOMBOL}>Pusatkan di modul</button>
          </div>
        </>
      )}
    </div>
  );
}
