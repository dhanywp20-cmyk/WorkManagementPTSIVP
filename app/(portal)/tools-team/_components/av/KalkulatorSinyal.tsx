'use client';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { Catatan, f, Kartu, Nilai, Pilih, TombolSalin } from '../bersama/Ui';
import { aksiLembar, lembarAV } from './lembar';
import { ANTARMUKA, bandwidthGbps, type Chroma, kebutuhanAntarmuka } from '@/lib/av/hitung/inti';

import { PanelJaringanAV } from './sinyal/PanelJaringanAV';
import { PanelTransport } from './sinyal/PanelTransport';

const RESOLUSI = [[1280, 720], [1920, 1080], [2560, 1440], [3840, 2160], [4096, 2160], [7680, 4320]];

export function KalkulatorSinyal() {
  const [res, setRes] = useIsi('sinyal.res', '3840x2160');
  const [hz, setHz] = useIsi('sinyal.hz', 60);
  const [bit, setBit] = useIsi('sinyal.bit', 8);
  const [chroma, setChroma] = useIsi<Chroma>('sinyal.chroma', '4:4:4');
  const [lebar, tinggi] = res.split('x').map(Number);
  const b = bandwidthGbps(lebar, tinggi, hz, bit, chroma);
  const antarmuka = ANTARMUKA.map(a => { const butuh = kebutuhanAntarmuka(a.jenis, lebar, tinggi, hz, bit, chroma); return { ...a, butuh, ok: a.gbps >= butuh }; });
  const ringkas = () => `${lebar}×${tinggi} @${hz}Hz ${bit}-bit ${chroma}: ±${f(b.dataGbps, 2)} Gbps. Cocok: ${antarmuka.filter(a => a.ok).map(a => a.nama).join(', ') || 'tidak ada (butuh kompresi DSC)'}.`;
  return (
    <div className="space-y-4">
    <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] items-start">
      <div className="lg:sticky lg:top-24">
      <Kartu judul="Format sinyal">
        <div className="grid grid-cols-2 gap-3">
          <Pilih label="Resolusi" nilai={res} onUbah={setRes} opsi={RESOLUSI.map(([w, h]) => ({ v: `${w}x${h}`, l: `${w} × ${h}` }))} />
          <Pilih label="Refresh" nilai={hz} onUbah={setHz} opsi={[24, 30, 50, 60, 120, 144].map(v => ({ v, l: `${v} Hz` }))} />
          <Pilih label="Bit depth" nilai={bit} onUbah={setBit} opsi={[8, 10, 12].map(v => ({ v, l: `${v}-bit` }))} />
          <Pilih label="Chroma" nilai={chroma} onUbah={setChroma} opsi={(['4:4:4', '4:2:2', '4:2:0'] as Chroma[]).map(v => ({ v, l: v }))} />
        </div>
      </Kartu>
      </div>
      <Kartu judul="Hasil" aksi={<TombolSalin teks={ringkas} {...aksiLembar(() => lembarAV('Bandwidth Sinyal Video',
        [['Resolusi', `${lebar} × ${tinggi}`], ['Refresh', `${hz} Hz`], ['Bit depth / chroma', `${bit}-bit · ${chroma}`]],
        [['Data video', `${f(b.dataGbps, 2)} Gbps`, true], ['Pixel clock', `${f(b.pixelClockMHz, 1)} MHz`]],
        'Timing standar termasuk blanking. Extender/matrix dengan kompresi (DSC, VC-2) bisa membawa format di atas kapasitas murninya.',
        [{ judul: 'Kecocokan antarmuka', jenis: 'tabel', kepala: ['Antarmuka', 'Butuh', 'Kapasitas', 'Status', 'Panjang kabel'], rataKanan: [1, 2],
          isi: antarmuka.map(a => [a.nama, `${f(a.butuh, 2)} Gbps`, `${a.gbps} Gbps`, a.ok ? 'Cukup' : 'Tidak cukup', a.panjang]) }]), 'Bandwidth Sinyal')} />}>
        <div className="kisi-nilai mb-3">
          <Nilai label="Data video (HDMI)" nilai={f(b.dataGbps, 2)} satuan="Gbps" ket={chroma === '4:2:2' ? '4:2:2 HDMI selalu dikirim dalam wadah 24 bit' : undefined} />
          <Nilai label="Pixel clock" nilai={f(b.pixelClockMHz, 1)} satuan="MHz" />
        </div>
        <ul className="divide-y divide-slate-100">
          {antarmuka.map(a => {
            const ok = a.ok;
            return (
              <li key={a.nama} className="py-2 flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="font-semibold text-slate-800">{a.nama}</span>
                  <span className="block text-[11.5px] text-slate-500">{a.panjang}</span>
                </span>
                <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full shrink-0 ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {ok ? 'Cukup' : 'Tidak cukup'} · {f(a.butuh, 2)} / {a.gbps} Gbps
                </span>
              </li>
            );
          })}
        </ul>
        <Catatan>Perhitungan memakai timing standar (termasuk blanking). Extender/matrix tertentu memakai kompresi (DSC, VC-2) sehingga bisa membawa format di atas kapasitas murninya - cek spesifikasi perangkat.</Catatan>
      </Kartu>
    </div>
    <PanelTransport gbps={b.dataGbps} format={`${lebar}×${tinggi} @${hz} Hz ${bit}-bit ${chroma}`} />
    <PanelJaringanAV />
    </div>
  );
}

