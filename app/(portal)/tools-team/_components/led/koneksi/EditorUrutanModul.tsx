'use client';
import { useState } from 'react';
import { ListOrdered, RotateCcw } from 'lucide-react';
import { Catatan, Pilih } from '../../bersama/Ui';
import { SUDUT } from './data';
import { kelasJudul, kelasTombol } from './Komponen';
import { MAKS_MODUL_URUT, nomoriModul, type PolaUrutan, polaDari, tukarModul, urutanPola } from './urutan-modul';
import type { AlatRuangKoneksi } from './useRuangKoneksi';

const kePola = (v: string, bolak: boolean): PolaUrutan => {
  const [arah, mulai] = v.split('|') as [PolaUrutan['arah'], PolaUrutan['mulai']];
  return { arah, mulai, bolak };
};
const OPSI = (['horizontal', 'vertikal'] as const).flatMap(arah => SUDUT.map(s => ({ v: `${arah}|${s.v}`, l: `${s.l} → ${arah === 'horizontal' ? 'mendatar' : 'tegak'}` })));

export function EditorUrutanModul({ a }: { a: AlatRuangKoneksi }) {
  const { nUnit, t, ubah } = a;
  const { rcKol: kol, rcBaris: baris } = t, { no, custom } = t.urutan;
  const jumlah = kol * baris, ukuran = `${a.aktif}|${kol}x${baris}`;
  const [pilih, setPilih] = useState<number | null>(null);
  const [nomori, setNomori] = useState<number[] | null>(null);
  const [ukuranLalu, setUkuranLalu] = useState(ukuran);
  if (ukuranLalu !== ukuran) { setUkuranLalu(ukuran); setPilih(null); setNomori(null); }
  if (jumlah < 2 || jumlah > MAKS_MODUL_URUT) return null;

  const pola = polaDari(no, kol, baris);
  const simpan = (baru: number[] | null) => { ubah({ urutanModul: baru && { kol, no: baru } }); setPilih(null); setNomori(null); };
  const klik = (i: number) => {
    if (nomori) {
      const daftar = nomori.includes(i) ? nomori.slice(0, nomori.indexOf(i)) : [...nomori, i];
      const jadi = nomoriModul(daftar, jumlah);
      if (jadi) simpan(jadi); else setNomori(daftar);
      return;
    }
    if (pilih === null) { setPilih(i); return; }
    if (pilih === i) { setPilih(null); return; }
    simpan(tukarModul(no, pilih, i));
  };
  const label = (i: number) => { if (!nomori) return `M${no[i]}`; const k = nomori.indexOf(i); return k < 0 ? '·' : `M${k + 1}`; };
  const petunjuk = nomori ? `Klik ${nUnit} yang menjadi M${nomori.length + 1}` : pilih !== null ? `M${no[pilih]} dipilih - klik ${nUnit} tujuan untuk bertukar` : `Klik dua ${nUnit} untuk menukar posisinya`;

  return (
    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className={kelasJudul}>Urutan {nUnit} dalam RC</span>
        {custom && <span className="rounded-sm bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">custom</span>}
      </div>
      <Pilih label="Pola" nilai={pola ? `${pola.arah}|${pola.mulai}` : 'custom'} onUbah={(v: string) => { if (v !== 'custom') simpan(urutanPola(kol, baris, kePola(v, pola?.bolak ?? false))); }}
        opsi={[...(pola ? [] : [{ v: 'custom', l: 'Custom (diatur sendiri)' }]), ...OPSI]} />
      {kol > 1 && baris > 1 && (
        <label className={`flex items-center gap-2 text-[12px] text-slate-700 ${pola ? '' : 'opacity-50'}`}>
          <input type="checkbox" checked={!!pola?.bolak} disabled={!pola} onChange={e => pola && simpan(urutanPola(kol, baris, { ...pola, bolak: e.target.checked }))} />
          Bolak-balik (zigzag)
        </label>
      )}
      <div className="overflow-auto max-h-72 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${kol}, minmax(38px, 1fr))` }} role="group" aria-label={`Urutan ${nUnit} dalam receiving card`}>
          {no.map((_, i) => {
            const on = pilih === i || !!nomori?.includes(i);
            return (
              <button key={i} type="button" onClick={() => klik(i)} aria-pressed={on} aria-label={`Kolom ${(i % kol) + 1} baris ${Math.floor(i / kol) + 1}: ${nomori && !on ? 'belum dinomori' : label(i)}`}
                className={`h-9 rounded-lg border text-[12px] font-bold tabular-nums ${on ? 'border-blue-600 bg-blue-700 text-white' : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50'}`}>
                {label(i)}
              </button>
            );
          })}
        </div>
      </div>
      <p role="status" className="text-[11.5px] text-slate-600">{petunjuk}</p>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={kelasTombol} onClick={() => { setPilih(null); setNomori(nomori ? null : []); }}><ListOrdered size={13} /> {nomori ? 'Batal' : 'Nomori ulang'}</button>
        {custom && !nomori && <button type="button" className={kelasTombol} onClick={() => simpan(null)}><RotateCcw size={13} /> Urutan awal</button>}
      </div>
      <Catatan>Dilihat dari depan layar. &quot;Nomori ulang&quot;: klik {nUnit} satu per satu sesuai urutan pemasangan di lapangan. Berlaku untuk semua receiving card screen ini dan ikut tersimpan serta tercetak.</Catatan>
    </div>
  );
}
