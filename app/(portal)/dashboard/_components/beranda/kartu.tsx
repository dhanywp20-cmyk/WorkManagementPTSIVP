'use client';

import React from 'react';
import { BAYANG_UBIN, LABEL_UBIN, UBIN } from '../widgets/primitives';
import { Angka, IkonPanah } from './grafik';

export const MERAH = '#dc2626';

/** Bayangan kartu + urutan animasi muncul. Lebar kolom diatur pembungkus `.bb-sel` (lihat Baris di IsiBeranda). */
export const gayaSel = (d: number) => ({ boxShadow: BAYANG_UBIN, ['--d' as string]: d }) as React.CSSProperties;

export function KepalaKartu({ judul, sisi, onBuka }: { judul: string; sisi?: React.ReactNode; onBuka?: () => void }) {
  return (
    <header className="bb-kepala-kartu">
      <h3 className={`${LABEL_UBIN} flex-1 truncate`}>{judul}</h3>
      {sisi}
      {onBuka && (
        <button type="button" onClick={onBuka} aria-label={`Buka ${judul}`} title={`Buka ${judul}`} className="bb-tombol-buka">
          <IkonPanah />
        </button>
      )}
    </header>
  );
}

/** Kartu umum di baris dashboard: judul, kalimat inti (satu kalimat yang langsung menjawab), lalu isi. */
export function Kartu({ judul, d = 0, onBuka, sisi, kalimat, kelas = '', children }: {
  judul: string; d?: number; kelas?: string; onBuka?: () => void; sisi?: React.ReactNode; kalimat?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <article className={`${UBIN} bb-naik ${kelas}`} style={gayaSel(d)}>
      <KepalaKartu judul={judul} sisi={sisi} onBuka={onBuka} />
      {kalimat && <p className="bb-kalimat">{kalimat}</p>}
      {children}
    </article>
  );
}

/** Ubin angka di baris KPI: tinggi seragam, angka besar, keterangan di bawah selalu menempel ke dasar kartu. */
export function KartuAngka({ d, judul, nilai, satuan, kanan, warnaNilai, onBuka, children }: {
  d: number; judul: string; nilai: number; satuan?: string; kanan?: React.ReactNode; warnaNilai?: string; onBuka?: () => void; children?: React.ReactNode;
}) {
  return (
    <article className={`${UBIN} bb-naik bb-sel-angka bb-ubin-angka`} style={gayaSel(d)}>
      <KepalaKartu judul={judul} onBuka={onBuka} />
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span className="bb-angka-besar" style={{ color: warnaNilai ?? 'var(--gt-0f172a, #0f172a)' }}><Angka nilai={nilai} /></span>
        {satuan && <span className="text-[12.5px] font-semibold text-slate-500 truncate">{satuan}</span>}
        {kanan && <span className="ml-auto text-[13px] font-bold text-slate-700 tabular-nums shrink-0">{kanan}</span>}
      </div>
      {children && <div className="mt-auto pt-3">{children}</div>}
    </article>
  );
}

export function Kosong({ teks }: { teks: string }) {
  return <p className="flex-1 grid place-items-center text-[12.5px] text-slate-500 text-center py-6">{teks}</p>;
}
