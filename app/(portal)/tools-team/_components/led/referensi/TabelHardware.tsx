'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { Hardware } from '@/lib/av/hitung/inti';
import { panelUntuk } from '@/lib/av/led/panel-controller';
import { jumlahLanRancangan } from '@/lib/av/led/panel-rancangan';
import { namaUnik } from '@/lib/av/led/referensi';
import { AsalBaris, Hapus, idBaris, kelasNo, SelAngka, SelTeks, Tambah, td, th, warnaBaris } from './Komponen';
import type { InfoBaris } from './useReferensiLED';

const PerancangPanel = dynamic(() => import('./perancang/PerancangPanel').then(m => m.PerancangPanel), { ssr: false });

function TombolPanel({ h, mati, onKlik }: { h: Hardware; mati: boolean; onKlik: () => void }) {
  const lan = h.panel ? jumlahLanRancangan(h.panel) : null, beda = lan !== null && lan !== h.port, resmi = !h.panel && !!panelUntuk(h.nama);
  if (mati) return <span className="whitespace-nowrap text-[11.5px] text-slate-600">{h.panel ? 'Buatan tim' : resmi ? 'Resmi' : 'Belum ada'}</span>;
  return (
    <button type="button" onClick={onKlik} title={beda ? `Gambar berisi ${lan} port LAN, kolom Port LAN ${h.port}. Samakan supaya gambarnya dipakai.` : `Susun colokan panel belakang ${h.nama}`}
      className={`whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[12px] font-bold ${beda
        ? 'border-amber-300 bg-amber-50 text-amber-900'
        : h.panel ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-blue-700 hover:bg-blue-50'}`}>
      {beda ? `Gambar ${lan} LAN, beda` : h.panel || resmi ? 'Ubah gambar' : 'Buat gambar'}
    </button>
  );
}

export function TabelHardware({ jenis, judul, data, info, onUbah, tampilSender, bolehTambah }: {
  jenis: 'kartu' | 'vp'; judul: string; data: Hardware[]; info: InfoBaris[]; onUbah: (d: Hardware[]) => void; tampilSender: boolean; bolehTambah: boolean;
}) {
  const set = (i: number, p: Partial<Hardware>) => onUbah(data.map((h, j) => (j === i ? { ...h, ...p } : h)));
  const [gambar, setGambar] = useState<number | null>(null);
  const digambar = gambar === null ? null : data[gambar] ?? null;
  return (
    <div>
      <p className="text-[12.5px] font-bold text-slate-800 mb-1.5">{judul}</p>
      <div className="relative overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className={th}>No</th><th className={th}>Model</th><th className={th}>Merek</th><th className={th}>Maks pixel</th><th className={th}>Port LAN</th>
              {tampilSender && <th className={th}>Sender bawaan</th>}
              <th className={th}>Gambar panel</th><th className={th}>Keterangan</th><th className={th}>Ditambahkan</th><th className={th}><span className="sr-only">Hapus</span></th>
            </tr>
          </thead>
          <tbody>
            {data.map((h, i) => { const mati = info[i].terkunci; return (
              <tr key={i} id={idBaris(jenis, i)} className={`border-t border-slate-100 ${warnaBaris(info[i])}`}>
                <td className={kelasNo}>{i + 1}</td>
                <td className={td}><SelTeks label="Model" nilai={h.nama} mati={mati} maks={60} onUbah={v => set(i, { nama: v })} lebar="w-36" /></td>
                <td className={td}><SelTeks label="Merek" nilai={h.merek ?? ''} mati={mati} maks={60} onUbah={v => set(i, { merek: v || undefined })} lebar="w-28" /></td>
                <td className={td}><SelAngka label="Maks pixel" nilai={h.maksPx} mati={mati} onUbah={v => set(i, { maksPx: Math.round(v) })} lebar="w-28" /></td>
                <td className={td}><SelAngka label="Port LAN" nilai={h.port} mati={mati} onUbah={v => set(i, { port: Math.round(v) })} lebar="w-16" /></td>
                {tampilSender && (
                  <td className={`${td} text-center`}>
                    <input type="checkbox" aria-label="Sender bawaan" checked={h.senderBawaan} disabled={mati} onChange={e => set(i, { senderBawaan: e.target.checked })} className="w-4 h-4" />
                  </td>
                )}
                <td className={td}><TombolPanel h={h} mati={mati} onKlik={() => setGambar(i)} /></td>
                <td className={td}><SelTeks label="Keterangan" nilai={h.ket} mati={mati} maks={200} onUbah={v => set(i, { ket: v })} lebar="w-56" /></td>
                <td className={td}><AsalBaris info={info[i]} /></td>
                <td className={td}>{!mati && <Hapus label={`Hapus ${h.nama}`} onKlik={() => onUbah(data.filter((_, j) => j !== i))} />}</td>
              </tr>
            ); })}
          </tbody>
        </table>
      </div>
      {bolehTambah && <Tambah teks="Tambah model" onKlik={() => onUbah([...data, { nama: namaUnik('Model baru', data.map(h => h.nama)), maksPx: 1_000_000, port: 2, senderBawaan: tampilSender, ket: '' }])} />}
      {digambar && gambar !== null && (
        <PerancangPanel key={gambar} hw={digambar} contoh={data.filter((_, j) => j !== gambar)} onTutup={() => setGambar(null)}
          onPakai={(panel, port) => { set(gambar, { panel, port }); setGambar(null); }} onHapus={() => { set(gambar, { panel: undefined }); setGambar(null); }} />
      )}
    </div>
  );
}
