'use client';
import { useState } from 'react';
import { JENIS_PORT, type JenisRancangan, lebarPort, svgPort } from '@/lib/av/led/panel-rancangan';
import { sel } from '../Komponen';

const ikon = (j: JenisRancangan) => {
  const p = { j, x: 0, y: 0, label: '' };
  if (j === 'teks') return '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="22"><text x="13" y="16" font-size="14" font-weight="800" text-anchor="middle" fill="#64748b" font-family="Segoe UI,Arial">T</text></svg>';
  const w = lebarPort(p);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 4}" height="26" viewBox="-2 -2 ${w + 4} 26">${svgPort(p, 0, null)}</svg>`;
};

export function PaletPort({ onTambah }: { onTambah: (j: JenisRancangan, label: string, jumlah: number) => void }) {
  const [jumlah, setJumlah] = useState(1);
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] font-bold text-slate-800">Klik colokan untuk menambahkannya ke panel</p>
        <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-700">Jumlah sekali klik
          <select value={jumlah} onChange={e => setJumlah(Number(e.target.value))} className={sel}>
            {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
        {JENIS_PORT.map(p => (
          <button key={p.j} type="button" onClick={() => onTambah(p.j, p.label, jumlah)} title={`Tambah ${p.nama}`}
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-2 text-center hover:border-blue-400 hover:bg-blue-50">
            <span className="grid h-7 place-items-center" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ikon(p.j) }} />
            <span className="text-[11.5px] font-semibold leading-tight text-slate-700">{p.nama}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
