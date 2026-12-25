import type { Seksi } from '../../bersama/cetak';
import { f } from '../../bersama/Ui';
import { type DataKoneksi, type PengaturanKoneksi, SUDUT, type Susunan, susunKoneksi } from './data';
import { gambarPanelKoneksi } from './panel';
import { svgKoneksi, svgKoneksiMulti } from './svg';
import { type LayarKoneksi, susunMulti, teksRentangPort } from './multi';
import { ringkasPort, teksRentang } from './ringkas-port';
import type { SudutMulai } from '@/lib/av/hitung/inti';
import { ketLabelSel, namaUnitKoneksi } from './svg-modul';
import { teksUrutan } from './urutan-modul';

export const teksCadangan = (t: Susunan) => (t.cadangan === 'loop' ? ` · loop cadangan +${t.portCadangan} kabel`
  : t.cadangan === 'controller' ? ` · +${t.controllerCadangan} controller cadangan` : '');

const teksSudut = (s: SudutMulai) => SUDUT.find(x => x.v === s)!.l.toLowerCase();

export const teksCara = (s: PengaturanKoneksi) => (s.mode === 'manual' ? 'kabel manual'
  : `mulai ${teksSudut(s.mulai)}, ${s.arah === 'horizontal' ? 'mendatar' : 'tegak'} pola ${s.pola}, ${s.bagi === 'baris' ? 'baris utuh' : 'isi penuh'}`);

const barisUrutan = (d: DataKoneksi, t: Susunan) => (!t.custom && t.urutan.custom ? `Urutan ${namaUnitKoneksi(d)} per RC (depan, atas ke bawah): ${teksUrutan(t.urutan.no, t.rcKol)}` : '');

export function ringkasanKoneksi(d: DataKoneksi, s: PengaturanKoneksi): string {
  const t = susunKoneksi(d, s), k = t.hasil;
  return [
    `Screen connection: ${k.sel.length} receiving card${t.rc ? ` ${t.rc.nama}` : ''} (${t.K}×${t.B}${t.kosong.size ? `, ${t.kosong.size} sel kosong` : ''}), resolusi ${t.resX}×${t.resY} px`,
    `${t.portTerpakai} port LAN${t.ppkPenuh > 0 ? ` · ${t.controller} controller × ${t.ppkPenuh} port` : ''}${teksCadangan(t)} · kapasitas ${f(t.pxPort / 1000, 0)} rb px/port, batas ${s.beban}%`,
    `Kabel: ${teksCara(s)}`,
    barisUrutan(d, t),
    ...ringkasPort(t).map(b => `- ${b.unit} · ${teksRentang(b)}: ${b.jumlah} RC/port, ${b.px.toLocaleString('id-ID')} px/port (${f(b.beban, 0)}%)`),
    k.tanpaPort.length ? `Belum tersambung: ${k.tanpaPort.length} receiving card` : '',
  ].filter(Boolean).join('\n');
}

const peringatanKoneksi = (k: Susunan['hasil']) => [k.galat, k.tanpaPort.length ? `${k.tanpaPort.length} receiving card belum tersambung.` : '',
  k.lewat.length ? `Port melebihi batas beban: ${k.lewat.join(', ')}.` : ''].filter((x): x is string => !!x);

function seksiPanel(d: DataKoneksi, t: Susunan): Seksi[] {
  const { gambar, sisa } = gambarPanelKoneksi(d, t);
  if (!gambar.length) return [];
  return [{ judul: 'Sending box / video controller · port yang dipakai', jenis: 'gambar', svg: gambar.map(g => g.svg),
    ket: [sisa > 0 ? `+${sisa} controller lagi dengan susunan port serupa.` : '', 'Port LAN berwarna = terpakai, label P1, P2, … sama dengan diagram. Abu-abu = kosong.'].filter(Boolean) }];
}

const teksBeban = (k: Susunan['hasil']) => `maks ${f(Math.max(0, ...k.port.map(p => p.beban)), 0)}%`;
const totalPx = (k: Susunan['hasil']) => k.port.reduce((a, p) => a + p.px, 0).toLocaleString('id-ID');

export function seksiCetakKoneksi(d: DataKoneksi, s: PengaturanKoneksi): Seksi[] {
  const t = susunKoneksi(d, s), k = t.hasil;
  const ket = `${t.K} × ${t.B} receiving card${t.rc ? ` ${t.rc.nama}` : ''} · ${t.resX} × ${t.resY} px · ${teksCara(s)}${teksCadangan(t)} · ${ketLabelSel([t])}${t.cadangan !== 'tidak' ? ', B = kabel cadangan dari ujung rantai' : ''}`;
  return [
    { judul: 'Screen connection (urutan kabel data)', jenis: 'gambar', svg: [svgKoneksi(d, t)], ket: [ket], peringatan: peringatanKoneksi(k) },
    ...seksiPanel(d, t),
    { judul: 'Pembagian port LAN (ringkas)', jenis: 'tabel', kepala: ['Kartu / controller', 'Port', 'RC per port', 'Pixel per port', 'Beban'], rataKanan: [2, 3, 4],
      isi: [
        ...ringkasPort(t).map(b => [b.unit, teksRentang(b), String(b.jumlah), b.px.toLocaleString('id-ID'), `${f(b.beban, 0)}%`]),
        ['Total', `${t.portTerpakai} port`, `${k.sel.length} RC`, totalPx(k), teksBeban(k)],
      ] },
  ];
}

export function ringkasanKoneksiMulti(layar: LayarKoneksi[], pisahKartu: boolean): string {
  if (layar.length === 1) return ringkasanKoneksi(layar[0].d, layar[0].s);
  const m = susunMulti(layar, pisahKartu), g = m.gabung, s0 = m.per[0].s;
  return [
    `Screen connection: ${m.per.length} screen pada 1 video processor${m.per[0].d.namaHw ? ` (${m.per[0].d.namaHw})` : ''}, ${g.hasil.sel.length} receiving card`,
    `${g.portTerpakai} port LAN${g.ppkPenuh > 0 ? ` · ${g.controller} controller × ${g.ppkPenuh} port` : ''}${teksCadangan(g)} · kapasitas ${f(g.pxPort / 1000, 0)} rb px/port, batas ${s0.beban}%`,
    ...m.per.flatMap(b => [
      `*${b.nama}* · ${teksRentangPort(b)} · ${b.t.hasil.sel.length} RC (${b.t.K}×${b.t.B}), ${b.t.resX}×${b.t.resY} px · kabel ${teksCara(b.s)}`,
      barisUrutan(b.d, b.t),
      ...ringkasPort(b.t).map(r => `- ${r.unit} · ${teksRentang(r)}: ${r.jumlah} RC/port, ${r.px.toLocaleString('id-ID')} px/port (${f(r.beban, 0)}%)`),
    ]),
    g.hasil.tanpaPort.length ? `Belum tersambung: ${g.hasil.tanpaPort.length} receiving card` : '',
  ].filter(Boolean).join('\n');
}

export function sidikKoneksi(layar: LayarKoneksi[], pisahKartu: boolean): string {
  const m = susunMulti(layar, pisahKartu), t = m.gabung, k = t.hasil, d = m.per[0].d;
  const kontrol = `${t.portTerpakai} port LAN${t.ppkPenuh > 0 ? ` · ${t.controller} controller × ${t.ppkPenuh} port` : ''}${teksCadangan(t)}`;
  return m.multi
    ? `${m.per.length} screen · 1 video processor${d.namaHw ? ` ${d.namaHw}` : ''} · ${k.sel.length} receiving card${t.rc ? ` ${t.rc.nama}` : ''} · ${kontrol} · ${m.per.map(b => `${b.nama} ${b.t.resX}×${b.t.resY}`).join(', ')}`
    : `${k.sel.length} receiving card${t.rc ? ` ${t.rc.nama}` : ''} (${t.K} × ${t.B}) · ${t.resX} × ${t.resY} px · ${kontrol} · ${teksCara(m.per[0].s)}`;
}

export function seksiCetakKoneksiMulti(layar: LayarKoneksi[], pisahKartu: boolean): Seksi[] {
  if (layar.length === 1) return seksiCetakKoneksi(layar[0].d, layar[0].s);
  const m = susunMulti(layar, pisahKartu), g = m.gabung, k = g.hasil;
  const ket = m.per.map(b => `${b.nama}: ${b.t.K} × ${b.t.B} receiving card${b.t.rc ? ` ${b.t.rc.nama}` : ''} · ${b.t.resX} × ${b.t.resY} px · ${teksRentangPort(b)} · ${teksCara(b.s)}`).join(' | ');
  return [
    { judul: `Screen connection · ${m.per.length} screen, 1 video processor (urutan kabel data)`, jenis: 'gambar', svg: [svgKoneksiMulti(m)],
      ket: [`${ket} · ${ketLabelSel(m.per.map(b => b.t))}${g.cadangan !== 'tidak' ? ', B = kabel cadangan dari ujung rantai' : ''}`], peringatan: peringatanKoneksi(k) },
    ...seksiPanel(m.per[0].d, g),
    { judul: 'Pembagian port LAN (ringkas)', jenis: 'tabel', kepala: ['Screen', 'Kartu / controller', 'Port', 'RC per port', 'Pixel per port', 'Beban'], rataKanan: [3, 4, 5],
      isi: [
        ...m.per.flatMap(b => ringkasPort(b.t).map(r => [b.nama, r.unit, teksRentang(r), String(r.jumlah), r.px.toLocaleString('id-ID'), `${f(r.beban, 0)}%`])),
        ['Total', '', `${g.portTerpakai} port`, `${k.sel.length} RC`, totalPx(k), teksBeban(k)],
      ] },
  ];
}
