'use client';

import React, { useMemo, useState } from 'react';
import type { KPIData } from '@/lib/kpi-dasbor';
import { AKSEN_UTAMA } from '../widgets/primitives';
import { fmtId } from './grafik';

type Baris = { label: string; nilai: number; warna?: string };
type KunciDimensi = 'produk' | 'divisi' | 'handler' | 'status';

const DIMENSI: { kunci: KunciDimensi; label: string }[] = [
  { kunci: 'produk', label: 'Produk' },
  { kunci: 'divisi', label: 'Divisi' },
  { kunci: 'handler', label: 'Handler' },
  { kunci: 'status', label: 'Status' },
];

const MAKS_BARIS = 8;

/** Satu tiket sering memuat beberapa produk ("Philips, Wyrestorm, Cue System"): dipecah per produk supaya
 *  peringkat menunjukkan produk mana yang paling sering terlibat, bukan kombinasi teks yang unik-unik. */
function pecahProduk(data: { product: string; count: number }[]): Baris[] {
  const peta = new Map<string, { label: string; nilai: number }>();
  for (const d of data) {
    const bagian = (d.product || '').split(/\s*[,;/]\s*|\s+&\s+/).map(s => s.trim()).filter(Boolean);
    for (const nama of bagian.length ? bagian : ['Tanpa produk']) {
      const kunci = nama.toLowerCase();
      const ada = peta.get(kunci);
      if (ada) ada.nilai += d.count; else peta.set(kunci, { label: nama, nilai: d.count });
    }
  }
  return [...peta.values()];
}

export function barisSumber(kpi: KPIData | null, dimensi: KunciDimensi): Baris[] {
  const t = kpi?.tickets;
  if (!t) return [];
  const mentah: Baris[] =
    dimensi === 'produk' ? pecahProduk(t.byProduct)
      : dimensi === 'divisi' ? t.byDivision.map(d => ({ label: d.div || 'Tanpa divisi', nilai: d.count }))
        : dimensi === 'handler' ? t.byHandler.map(h => ({ label: h.name || 'Belum ada handler', nilai: h.count }))
          : t.byStatus.map(s => ({ label: s.status || '—', nilai: s.count, warna: s.color }));
  return mentah.filter(b => b.nilai > 0).sort((a, b) => b.nilai - a.nilai || a.label.localeCompare(b.label));
}

export function KalimatSumber({ kpi }: { kpi: KPIData | null }) {
  const atas = barisSumber(kpi, 'produk')[0];
  if (!atas) return <>Belum ada data tiket.</>;
  return <><b className="font-extrabold">{atas.label}</b> paling sering terlibat tiket: {atas.nilai} tiket.</>;
}

export function PeringkatSumber({ kpi }: { kpi: KPIData | null }) {
  const [dimensi, setDimensi] = useState<KunciDimensi>('produk');
  const [semua, setSemua] = useState(false);
  const baris = useMemo(() => barisSumber(kpi, dimensi), [kpi, dimensi]);
  const total = baris.reduce((n, b) => n + b.nilai, 0);
  const puncak = baris[0]?.nilai ?? 1;
  const tampil = semua ? baris : baris.slice(0, MAKS_BARIS);
  const sisa = baris.length - tampil.length;
  const sisaNilai = baris.slice(tampil.length).reduce((n, b) => n + b.nilai, 0);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="bb-segmen bb-segmen-kecil self-start mb-3" role="tablist" aria-label="Kelompokkan tiket menurut">
        {DIMENSI.map(d => (
          <button key={d.kunci} type="button" role="tab" aria-selected={d.kunci === dimensi}
            onClick={() => { setDimensi(d.kunci); setSemua(false); }}>{d.label}</button>
        ))}
      </div>
      {!baris.length ? (
        <p className="flex-1 grid place-items-center text-[12.5px] text-slate-500 py-6">Belum ada data.</p>
      ) : (
        <>
          <div className="bb-peringkat-wadah">
          <ol key={dimensi} className={`bb-peringkat bb-geser ${semua ? 'bb-peringkat-semua' : ''}`} role="tabpanel"
            aria-label={`Tiket per ${DIMENSI.find(d => d.kunci === dimensi)?.label.toLowerCase()}`}>
            {tampil.map((b, i) => (
              <li key={b.label} className="bb-peringkat-baris">
                <span className="bb-peringkat-no">{i + 1}</span>
                <span className="bb-peringkat-nama" title={b.label}>{b.label}</span>
                <span className="bb-peringkat-angka">{b.nilai}<small>{fmtId((b.nilai / total) * 100, 0)}%</small></span>
                <span className="bb-peringkat-bilah" aria-hidden="true">
                  <i style={{ width: `${Math.max(2, (b.nilai / puncak) * 100)}%`, background: b.warna || AKSEN_UTAMA }} />
                </span>
              </li>
            ))}
          </ol>
          </div>
          <p className="bb-catatan mt-auto pt-3 flex items-center gap-2">
            <span className="truncate">
              {dimensi === 'produk' ? `${baris.length} produk` : `${baris.length} ${DIMENSI.find(d => d.kunci === dimensi)?.label.toLowerCase()}`}
              {sisa > 0 && ` · ${sisa} lainnya (${sisaNilai} tiket)`}
              {dimensi === 'produk' && ' · satu tiket bisa memuat beberapa produk'}
            </span>
            {baris.length > MAKS_BARIS && (
              <button type="button" onClick={() => setSemua(v => !v)} className="ml-auto shrink-0 font-semibold hover:underline" style={{ color: AKSEN_UTAMA }}>
                {semua ? 'Ringkas' : 'Lihat semua'}
              </button>
            )}
          </p>
        </>
      )}
    </div>
  );
}
