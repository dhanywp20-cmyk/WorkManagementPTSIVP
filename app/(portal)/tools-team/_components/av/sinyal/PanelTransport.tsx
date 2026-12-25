'use client';
import { useIsi } from '../../bersama/berkas/RuangBerkas';
import { Angka, Catatan, f, Kartu, TombolSalin } from '../../bersama/Ui';
import { aksiLembar, lembarAV } from '../lembar';
import { KEBUTUHAN_TRANSPORT, type Kebutuhan, labelJarakMaks, pilihTransport } from '@/lib/av/perangkat/transport';

const CATATAN = 'Jarak maksimum adalah angka tipikal kabel / extender bersertifikat; cek datasheet perangkat. HDBaseT memakai kabel Cat solid STP terminasi rapi tanpa sambungan; '
  + 'AV-over-IP butuh switch managed (IGMP snooping, jumbo frame untuk 10 GbE). Kebutuhan yang tidak dibawa transport bisa ditarik kabel terpisah (mis. USB extender sendiri).';

export function PanelTransport({ gbps, format }: { gbps: number; format: string }) {
  const [jarak, setJarak] = useIsi('sinyal.jarak', 30);
  const [butuh, setButuh] = useIsi<Kebutuhan[]>('sinyal.butuh', ['kontrol']);
  const { hasil, saran } = pilihTransport(gbps, jarak, butuh);
  const label = (k: Kebutuhan) => KEBUTUHAN_TRANSPORT.find(x => x.v === k)?.l ?? k;
  const alih = (k: Kebutuhan, aktif: boolean) => setButuh(b => (aktif ? [...b.filter(x => x !== k), k] : b.filter(x => x !== k)));
  const teksButuh = butuh.length ? butuh.map(label).join(', ') : 'video saja';
  const ringkas = () => [
    `*Transport video ${format} (±${f(gbps, 2)} Gbps), jarak ${f(jarak, 0)} m*`, `Kebutuhan: ${teksButuh}`,
    saran ? `Rekomendasi: ${saran.l} - ${saran.kabel}` : 'Tidak ada transport yang memenuhi semua syarat.',
    ...hasil.filter(h => h.ok && h !== saran).map(h => `- Alternatif: ${h.l}`),
  ].join('\n');
  const lembar = () => lembarAV('Pemilihan Extender / Transport Video',
    [['Format', format], ['Bandwidth', `±${f(gbps, 2)} Gbps`], ['Jarak sumber → display', `${f(jarak, 0)} m`], ['Kebutuhan', teksButuh]],
    [['Rekomendasi', saran?.l ?? 'Tidak ada yang memenuhi semua syarat', true], ['Kabel', saran?.kabel ?? '-'], ['Catatan', saran?.ket ?? 'Turunkan format, bagi kebutuhan ke kabel terpisah, atau pakai fiber / AV-over-IP.']],
    CATATAN,
    [{ judul: 'Perbandingan transport', jenis: 'tabel', kepala: ['Transport', 'Jarak maks', 'Status', 'Keterangan'],
      isi: hasil.map(h => [h.l, labelJarakMaks(h, gbps), h.ok ? (h === saran ? 'Rekomendasi' : 'Memenuhi') : 'Tidak', h.ok ? h.ket : h.alasan.join('; ')]) }]);
  return (
    <Kartu judul="Pilih extender / transport" aksi={<TombolSalin teks={ringkas} {...aksiLembar(lembar, 'Transport Video')} />}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] items-start">
        <div className="space-y-3">
          <Angka label="Jarak sumber → display" nilai={jarak} onUbah={v => v > 0 && setJarak(v)} satuan="m" bantuan="Panjang jalur kabel sebenarnya (naik-turun plafon & tray), bukan jarak lurus." />
          <fieldset>
            <legend className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">Kebutuhan tambahan</legend>
            <div className="space-y-1.5">
              {KEBUTUHAN_TRANSPORT.map(k => (
                <label key={k.v} className="flex items-start gap-2 cursor-pointer select-none rounded-lg px-2 py-1.5 hover:bg-slate-50">
                  <input type="checkbox" checked={butuh.includes(k.v)} onChange={e => alih(k.v, e.target.checked)} className="mt-0.5 w-4 h-4 accent-blue-700 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-slate-800">{k.l}</span>
                    <span className="block text-[11.5px] text-slate-500 leading-snug">{k.ket}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="min-w-0">
          <div className={`rounded-xl border px-3 py-2.5 mb-2 ${saran ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${saran ? 'text-emerald-800' : 'text-amber-800'}`}>
              Rekomendasi <span className="normal-case tracking-normal font-semibold">· {format} · ±{f(gbps, 2)} Gbps</span>
            </p>
            <p className="text-[15px] font-extrabold text-slate-900 mt-0.5">{saran?.l ?? 'Tidak ada yang memenuhi semua syarat'}</p>
            <p className="text-[12px] text-slate-600 leading-snug mt-0.5">
              {saran ? `${saran.kabel}. ${saran.ket}` : 'Turunkan format (mis. 4:2:0 / 30 Hz), tarik kebutuhan tambahan lewat kabel terpisah, atau pilih fiber / AV-over-IP.'}
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {hasil.map(h => (
              <li key={h.v} className="py-2 flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="font-semibold text-slate-800">{h.l}</span>
                  <span className={`block text-[11.5px] leading-snug ${h.ok ? 'text-slate-500' : 'text-rose-700'}`}>
                    {h.ok ? `Maks ${labelJarakMaks(h, gbps)} · ${h.kabel}` : h.alasan.join(' · ')}
                  </span>
                </span>
                <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${h === saran ? 'bg-emerald-600 text-white' : h.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {h === saran ? 'Rekomendasi' : h.ok ? 'Memenuhi' : 'Tidak'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Catatan>{CATATAN}</Catatan>
    </Kartu>
  );
}
