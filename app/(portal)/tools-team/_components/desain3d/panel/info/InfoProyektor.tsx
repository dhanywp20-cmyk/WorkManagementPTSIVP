'use client';
import {
  catatanSebaran, sebaranGambar, sisiTembak, teksSebaran, type Kotak, BATAS_LUBER, luberLayar, masukkanKeLayar, teksLuber,
  type Benda, cakupanProyektor, gainLayarDari, hasilPanasonic, jarakUntukLebar, lebarAsliUntuk, keteranganPanel, koreksiJarakDari,
  permukaanBenda, kotakGrid, labelKotakGrid, PILIHAN_KOLOM_GRID, warnaSah, warnaSinarProyektor, kontrasProyektor, layarTerdekat,
  lumenDari, luxRuangDari, proyektorKeLayar, ruangDari, sinarProyektor, TARGET_KONTRAS, tiltDari, tiltKeLayar, zoomLensa,
} from '../../inti';
import { f, fTetap, Catatan } from '../../../bersama/Ui';
import type { KeadaanDesain } from '../../useKeadaanDesain';
import { SusunBlending } from '../SusunBlending';
import { alatAvBoleh } from '@/lib/lisensi/klien';

const TEKS_ILUMINANSI = 'Sama dengan kalkulator Panasonic: lumen dibagi luas gambar, tanpa cahaya ruangan (setara ruang gelap 0 lux). Pengaruh lampu ruangan dihitung di bagian Kontras.';
const TEKS_TANPA_PANEL = 'Resolusi panel (native) belum diisi, jadi lumen dihitung penuh. Panel 16:10 (WUXGA) dengan sinyal 16:9 hanya memakai 90% lumen; isi resolusi panel agar sama dengan kalkulator Panasonic.';

export function InfoProyektor({ p, K }: { p: Benda; K: KeadaanDesain }) {
  const { benda, gantiBenda, gridSinar, infoBlending, kotakRuang, ruang, setGridSinar, setRuang, setTargetKontras, tampilBlending, targetKontras } = K;
  const blokSinarSebenarnya = (layar: Benda | null) => {
    const semuaP = benda.filter(b => b.jenis === 'proyektor');
    const calon = layar ? [layar] : benda.filter(b => b.jenis === 'bidang' && ruangDari(ruang, b.x) === ruangDari(ruang, p.x));
    let pilih: { s: Benda; c: ReturnType<typeof cakupanProyektor>; i: number } | null = null;
    for (const s of calon) {
      const P = permukaanBenda(s);
      const ikut = semuaP.filter(q => (layar ? sinarProyektor(q, benda, ruang).layar?.id === s.id : true));
      const c = cakupanProyektor(ikut, P);
      const i = ikut.findIndex(q => q.id === p.id);
      if (i < 0 || c.meleset[i] >= 0.95) continue;
      if (!pilih || c.meleset[i] < pilih.c.meleset[pilih.i]) pilih = { s, c, i };
    }
    if (!pilih) return null;
    const { s, c, i } = pilih, baik = c.tertutup >= 0.99 && !c.celah.length && c.meleset[i] <= 0.05;
    const pr = (n: number) => `${f(n * 100, n > 0.99 && n < 1 ? 1 : 0)}%`;
    return (
      <p className={`text-[12px] font-semibold leading-relaxed ${baik ? 'text-emerald-700' : 'text-amber-700'}`}>
        Sinar sebenarnya: {s.nama} tertutup {pr(c.tertutup)}{c.celah.length ? ` (celah ${c.celah.join(', ')})` : ''}, cahaya proyektor ini meleset {pr(c.meleset[i])}
        {c.tumpang > 0.01 ? `, area blending ${pr(c.tumpang)}` : ''}.
        {Math.abs(tiltDari(p)) > 1 && layar ? ' Gambar trapesium karena menunduk - Posisikan otomatis memasang proyektor lurus.' : ''}
        {c.meleset[i] > 0.05 && !layar ? ' Cahaya di luar bidang perlu di-mask di media server.' : ''}
      </p>
    );
  };
  const blokSebaran = (k: Kotak) => {
    if (benda.some(b => (b.jenis === 'bidang' || b.jenis === 'layar') && ruangDari(ruang, b.x) === ruangDari(ruang, p.x))) return null;
    const s = sebaranGambar(p, k), u = sisiTembak(p, k), t = teksSebaran(s, u);
    return t ? <p className="text-[12px] font-semibold text-amber-700 leading-relaxed">Gambar terbagi: {t}. {catatanSebaran(s, u)}</p> : null;
  };
  const blokMask = () => {
    if (!benda.some(b => (b.jenis === 'bidang' || b.jenis === 'layar') && ruangDari(ruang, b.x) === ruangDari(ruang, p.x))) return null;
    return (
      <label className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-2 text-[12px] text-slate-700 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 mt-0.5" checked={!!p.maskBidang} onChange={e => gantiBenda({ ...p, maskBidang: e.target.checked || undefined })} />
        <span><b className="text-slate-800">Mask ke bidang</b> - simulasi masking konten di media server: piksel di luar layar / bidang dihitamkan. Mati (bawaan) = cahaya nyata, termasuk yang tumpah ke dinding & lantai. Proyektor yang digeser perlu di-mask ulang di lokasi.</span>
      </label>
    );
  };
  const blokGrid = (lebar: number, tinggi: number) => {
    const kg = kotakGrid(lebar, tinggi, p.gridKolom);
    const semuaP = benda.filter(b => b.jenis === 'proyektor');
    const warnaAwal = warnaSinarProyektor(p, Math.max(0, semuaP.findIndex(x => x.id === p.id)), semuaP.length);
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-2 space-y-1.5">
        <label className="flex items-center justify-between text-[12px] font-bold text-slate-800">
          Grid cahaya
          <input type="checkbox" className="w-4 h-4" checked={gridSinar} onChange={e => setGridSinar(e.target.checked)} />
        </label>
        <p className="text-[12.5px] font-bold tabular-nums" style={{ color: warnaSah(p.warnaGrid) ?? warnaAwal }}>{labelKotakGrid(kg)}</p>
        <div className="flex flex-wrap items-center gap-1">
          {PILIHAN_KOLOM_GRID.map(k => (
            <button key={k} type="button" onClick={() => gantiBenda({ ...p, gridKolom: k })} title={`${k} kolom`}
              className={`px-2 py-0.5 rounded-md text-[11.5px] font-semibold border ${kg.kolom === k ? 'bg-blue-700 border-blue-700 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{k}</button>
          ))}
          <span className="text-[11px] text-slate-500 ml-0.5">kolom · {kg.kolom} × {kg.baris}</span>
        </div>
        <div className="flex items-center gap-2">
          <input type="color" aria-label="Warna grid" value={warnaSah(p.warnaGrid) ?? warnaAwal} onChange={e => gantiBenda({ ...p, warnaGrid: e.target.value })}
            className="h-7 w-10 rounded-md border border-slate-200 bg-white p-0.5 cursor-pointer" />
          <span className="text-[11.5px] text-slate-600">{warnaSah(p.warnaGrid) ? 'Warna grid' : 'Warna grid = warna sinar'}</span>
          {warnaSah(p.warnaGrid) && <button type="button" onClick={() => gantiBenda({ ...p, warnaGrid: undefined })} className="ml-auto text-[11px] font-semibold text-slate-500 hover:text-slate-800">Otomatis</button>}
        </div>
      </div>
    );
  };
  const blokHasilPanasonic = () => {
    const h = hasilPanasonic(p, benda, ruang);
    if (h.L === null) return <p className="text-[12px] text-slate-600">Sumbu lensa tidak mengenai layar, bidang, maupun permukaan ruang - projection distance tidak bisa dihitung.</p>;
    const m = (v: number) => `${fTetap(v)} m`;
    const panel = keteranganPanel(p);
    const baris = (k: string, v: React.ReactNode) => (
      <div className="flex justify-between gap-2"><span className="text-slate-600">{k}</span><span className="font-bold text-slate-900 text-right">{v}</span></div>
    );
    return (
      <div className="rounded-lg border border-blue-200 bg-white p-2 space-y-1 text-[12px] tabular-nums">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-900">Hasil kalkulator lensa{p.modelProduk || p.sumberLensa ? ` · ${p.modelProduk ?? p.sumberLensa}` : ' · lensa manual'}</span>
        {!p.modelProduk && !p.sumberLensa && <span className="block text-[11px] text-amber-700">Throw ratio & koreksi b diisi manual, belum dari data pabrikan.</span>}
        <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 pt-0.5">Projection size</span>
        {baris('Aspect ratio', `${h.rasio}${panel ? ` (${panel})` : ''}`)}
        {baris('Diagonal', `${m(h.diagonalM)} / ${fTetap(h.diagonalInci, 2)}"`)}
        {baris('Height (H) × Width (W)', `${m(h.tinggi)} × ${m(h.lebar)}`)}
        <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 pt-0.5">Projection distance</span>
        {baris(`L ke ${h.sasaran?.nama ?? 'dinding / lantai'}${h.cara === 'sumbu' ? ' (sepanjang sumbu)' : ''}`, m(h.L))}
        {baris('L zoom wide – tele (gambar ini)', Math.abs(h.rentangL[1] - h.rentangL[0]) > 5e-4 ? `${fTetap(h.rentangL[0])} – ${m(h.rentangL[1])}` : m(h.rentangL[0]))}
        {baris('Throw ratio · b sekarang', `${f(h.tr, 3)} : 1 · ${fTetap(h.b, 3)} m`)}
        {(h.vsAtas !== null || h.hs !== null) && (
          <>
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 pt-0.5">
              Lens shift (maks.){panel ? ` - pojok gambar ${h.rasio} di daerah lensa panel ${h.panel}` : ''}
            </span>
            {h.vsAtas !== null && baris('VS atas / bawah', `${fTetap(h.vsAtas)} / ${m(h.vsBawah ?? 0)}`)}
            {h.hs !== null && baris('HS kiri-kanan', `±${m(h.hs)}`)}
          </>
        )}
        <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 pt-0.5">Brightness</span>
        {baris('Projector output', `${Math.round(h.lumenGambar).toLocaleString('id-ID')} lm${h.lumenGambar < h.lumen - 0.5 ? ` (dari ${h.lumen.toLocaleString('id-ID')})` : ''}`)}
        {baris('Screen illuminance', `${Math.round(h.lux ?? 0).toLocaleString('id-ID')} lx`)}
        <p className="pt-1 text-[11px] leading-relaxed text-slate-500">{TEKS_ILUMINANSI}</p>
        {!p.resolusiProyektor && <p className="text-[11px] leading-relaxed font-semibold text-amber-700">{TEKS_TANPA_PANEL}</p>}
      </div>
    );
  };
  const blend = tampilBlending ? infoBlending.filter(b => b.a === p.id || b.b === p.id) : [];
  const blokBlending = blend.length ? (
    <div className="rounded-lg border border-violet-200 bg-violet-50/60 p-2 space-y-1">
      <span className="block text-[11px] font-bold uppercase tracking-wider text-violet-800">Area blending</span>
      {blend.map(b => {
        const sendiri = b.a === p.id;
        return (
          <p key={`${b.a}-${b.b}`} className="text-[12px] text-slate-700 leading-relaxed">
            Dengan <b>{sendiri ? b.namaB : b.namaA}</b> ({b.arah}): <b>{Math.round(b.lebarM * 100)} cm</b> ·{' '}
            <b>{Math.round(sendiri ? b.persenA : b.persenB)}%</b> {b.arah === 'kiri-kanan' ? 'lebar' : 'tinggi'} gambar proyektor ini
          </p>
        );
      })}
      <Catatan>Isi persen ini di pengaturan edge blending (software / processor); umumnya 10-25% dari lebar / tinggi gambar.</Catatan>
    </div>
  ) : null;
  const blokKontras = (p: Benda, kePermukaan: boolean, layar: Benda | null = null) => {
    const kp = kontrasProyektor(p, benda, ruang, targetKontras);
    const warna = kp.cukup ? 'text-emerald-700' : kp.kontras >= targetKontras * 0.6 ? 'text-amber-700' : 'text-rose-700';
    const ambPerlu = kp.luxGambar / Math.max(0.01, targetKontras - 1);
    const dimSekarang = ruang.dimmer ?? 100;
    const luxLampu = kp.cahaya.total - kp.cahaya.siang - kp.cahaya.layar;
    const dimPerlu = kp.cahaya.dariLampu && luxLampu > 0 ? Math.floor((((ambPerlu - kp.cahaya.siang - kp.cahaya.layar) / luxLampu) * dimSekarang) / 5) * 5 : null;
    const pantulLayar = kp.cahaya.layar > 0.5 ? <> + pantulan gambar proyektor {f(kp.cahaya.layar, 0)} lux</> : null;
    const sl = kp.silau, warnaSilau = sl.tingkat === 'silau' ? 'text-rose-700' : sl.tingkat === 'terang' ? 'text-amber-700' : 'text-emerald-700';
    const tidakCukup = Number.isFinite(kp.lumenPerlu) ? `butuh proyektor ±${kp.lumenPerlu.toLocaleString('id-ID')} lm`
      : kp.batasPantul <= targetKontras ? `pantulan gambar ke dinding & plafon membatasi kontras ±${f(kp.batasPantul, 0)} : 1, tambah lumen tidak menaikkan kontras (pakai dinding / plafon gelap atau layar ALR)`
        : `melebihi kontras asli proyektor (${p.kontrasAsli?.toLocaleString('id-ID')} : 1), lumen berapa pun tidak cukup`;
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-2 space-y-1.5">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">Kontras vs lampu ruangan</span>
        <select aria-label="Target kontras" value={targetKontras} onChange={e => setTargetKontras(Number(e.target.value))}
          className="block w-full min-w-0 rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11.5px] text-slate-800">
          {TARGET_KONTRAS.map(t => <option key={t.v} value={t.v}>Target {t.l} · {t.ket}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-1.5 text-center">
          <div className="rounded-md bg-slate-50 px-1 py-1"><Catatan>Gambar (iluminansi)</Catatan><p className="text-[13px] font-extrabold text-slate-900 tabular-nums">{f(kp.luxGambar, 0)} lux</p></div>
          <div className="rounded-md bg-slate-50 px-1 py-1"><Catatan>Luminance · gain {f(kp.gain, 2)}</Catatan><p className="text-[13px] font-extrabold text-slate-900 tabular-nums">{f(kp.luminance, 0)} cd/m²</p>
            <p className={`text-[10.5px] font-bold ${warnaSilau}`}>{sl.tingkat === 'silau' ? 'Silau' : sl.tingkat === 'terang' ? 'Terang' : 'Nyaman'} · {f(sl.rasio, 1)}× batas</p></div>
          <div className="rounded-md bg-slate-50 px-1 py-1"><Catatan>Cahaya ruang di {kePermukaan ? 'permukaan' : 'layar'}</Catatan><p className="text-[13px] font-extrabold text-slate-900 tabular-nums">{f(kp.cahaya.total, 0)} lux</p></div>
          <div className="rounded-md bg-slate-50 px-1 py-1"><Catatan>Kontras</Catatan><p className={`text-[13px] font-extrabold tabular-nums ${warna}`}>{f(kp.kontras, 1)} : 1</p></div>
        </div>
        {layar && (
          <label className="flex items-center gap-2 text-[11.5px] text-slate-700">
            Gain layar {layar.nama}
            <input type="number" min={0.1} max={5} step={0.05} value={gainLayarDari(layar)} aria-label="Gain layar"
              onChange={e => { const v = Number(e.target.value); if (v >= 0.1 && v <= 5) gantiBenda({ ...layar, gainLayar: Math.round(v * 100) / 100 }); }}
              className="w-20 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[12px] tabular-nums" />
            <span className="text-slate-500">(datasheet kain layar; putih doff 1,0 · abu-abu 0,8)</span>
          </label>
        )}
        <p className="text-[11.5px] text-slate-600 leading-relaxed">
          {kp.cahaya.dariLampu
            ? <>Dari {kp.cahaya.jumlahLampu} lampu (dimmer semua {dimSekarang}%): langsung {f(kp.cahaya.langsung, 0)} + pantulan ruangan {f(kp.cahaya.pantul, 0)} lux{kp.cahaya.siang > 0.5 ? <> + cahaya siang jendela {f(kp.cahaya.siang, 0)} lux</> : null}{pantulLayar}. Gambar {f(kp.luas, 1)} m² dari {lumenDari(p).toLocaleString('id-ID')} lm.</>
            : <>Belum ada lampu di desain: memakai {typeof ruang.luxManual === 'number'
              ? 'lux terukur'
              : <>perkiraan cahaya ruangan &quot;{ruang.cahaya ?? 'terang'}&quot;</>} ±{luxRuangDari(ruang)} lux{kp.cahaya.siang > 0.5 ? <> + cahaya siang jendela {f(kp.cahaya.siang, 0)} lux</> : null}{pantulLayar}. Tambah lampu (Tambah → Interior &amp; pencahayaan) untuk hitungan nyata.</>}
        </p>
        {sl.tingkat !== 'nyaman' && (
          <p className={`text-[11.5px] font-semibold leading-relaxed ${warnaSilau}`}>
            {sl.tingkat === 'silau'
              ? <>Terlalu terang / silau: {f(kp.luminance, 0)} cd/m², ±{f(sl.rasio, 1)}× batas nyaman {f(sl.nyaman, 0)} cd/m² untuk ruangan ini. Turunkan lumen (mode eco / daya lampu), pakai layar abu-abu (gain lebih kecil), atau nyalakan sebagian lampu.</>
              : <>Terang: ±{f(sl.rasio, 1)}× batas nyaman {f(sl.nyaman, 0)} cd/m². Masih wajar untuk presentasi, bisa melelahkan mata bila ditonton lama.</>}
          </p>
        )}
        {kp.cukup
          ? <p className="text-[12px] font-semibold text-emerald-700">Memenuhi target {targetKontras} : 1.</p>
          : (
            <div className="space-y-1">
              <p className={`text-[12px] font-semibold ${warna}`}>Di bawah target {targetKontras} : 1 - {tidakCukup}, atau kurangi cahaya lampu di {kePermukaan ? 'permukaan' : 'layar'} sampai ±{f(ambPerlu, 0)} lux.</p>
              {kp.cahaya.siang > 0.5 && (ruang.tirai ?? 0) < 100 && (
                <button type="button" onClick={() => setRuang(r => ({ ...r, tirai: 100 }))}
                  className="mr-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100">
                  Tutup tirai jendela (−{f(kp.cahaya.siang, 0)} lux)
                </button>
              )}
              {dimPerlu !== null && dimPerlu < dimSekarang && (
                <button type="button" onClick={() => setRuang(r => ({ ...r, dimmer: Math.max(0, dimPerlu) }))}
                  className="px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100">
                  {dimPerlu <= 0 ? 'Matikan semua lampu' : `Redupkan semua lampu ke ${dimPerlu}%`}
                </button>
              )}
            </div>
          )}
      </div>
    );
  };

    const sn = sinarProyektor(p, benda, ruang);
    const k = kotakRuang[ruangDari(ruang, p.x)] ?? kotakRuang[0];
    const tombolKecil = 'px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100';
    const lyr = sn.layar;
    if (!lyr) {
      const dekat = layarTerdekat(p, benda, ruang);
      const cahaya = K.ukuranCahaya[p.id];
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
          {blokHasilPanasonic()}
          {cahaya?.permukaan && <p className="text-[12px] text-slate-700 leading-relaxed">Cahaya jatuh di <b>{cahaya.permukaan}</b>, tilt {f(tiltDari(p), 1)}°.</p>}
          {blokSebaran(k)}
          {blokSinarSebenarnya(null)}
          {dekat
            ? <button type="button" className={tombolKecil} onClick={() => gantiBenda(proyektorKeLayar(p, dekat, k, ruang))}>Arahkan ke {dekat.nama}</button>
            : !cahaya?.permukaan && <p className="text-[12px] text-slate-600" title="Tambah → Display → Layar proyektor">Belum ada layar</p>}
          {blokMask()}
          {blokGrid(K.ukuranCahaya[p.id]?.lebar ?? sn.lebar, K.ukuranCahaya[p.id]?.tinggi ?? sn.tinggi)}
          {blokKontras(p, true)}
          {blokBlending}
        </div>
      );
    }
    const selisih = (sn.lebar - lyr.w) / lyr.w;
    const pasLebar = Math.abs(selisih) <= 0.03;
    const [zMin, zMax] = zoomLensa(p), trPas = sn.trPas ?? 0;
    const [jMin, jMax] = jarakUntukLebar(p, lebarAsliUntuk(p, lyr.w, lyr.h)), kj = koreksiJarakDari(p);
    const zoomBisa = trPas >= zMin - 0.005 && trPas <= zMax + 0.005;
    const sv = sn.selisihV ?? 0, sh = sn.selisihH ?? 0;
    const pasTinggi = Math.abs(sv) <= 0.03, pasSamping = Math.abs(sh) <= 0.05;
    const cm = (m: number) => `${f(Math.abs(m) * 100, 0)} cm`;
    const luber = luberLayar(p, lyr), keluarLayar = luber.maks > BATAS_LUBER && !p.maskBidang;
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
        {blokHasilPanasonic()}
        {keluarLayar && (
          <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-2 space-y-1.5">
            <p className="text-[12.5px] font-bold text-amber-900">Cahaya keluar dari layar: {teksLuber(luber)}.</p>
            {p.rasioProyektor !== lyr.rasio && <p className="text-[12px] text-amber-800">Rasio sinyal {p.rasioProyektor ?? '16:9'} tidak sama dengan layar {lyr.rasio}.</p>}
            <button type="button" onClick={() => gantiBenda(masukkanKeLayar(p, lyr, k, ruang).benda)}
              title="Menyamakan rasio sinyal dengan layar, mengatur jarak, zoom & lens shift; bila masih tersisa, cahaya di-mask"
              className="px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-blue-700 bg-blue-700 text-white hover:bg-blue-800">Masukkan cahaya ke layar</button>
          </div>
        )}
        <p className="text-[12px] text-slate-700 leading-relaxed">
          Tilt {f(tiltDari(p), 1)}°. Agar pas selebar {lyr.nama} ({fTetap(lyr.w)} m) perlu throw ratio <b>{f(sn.trPas ?? 0, 3)} : 1</b>.
          {' '}L untuk gambar pas: <b>{fTetap(jMin)}{Math.abs(jMax - jMin) > 0.0005 ? `–${fTetap(jMax)}` : ''} m</b> (zoom TR {f(zMin, 3)}{zMax - zMin > 0.005 ? `–${f(zMax, 3)}` : ''}{kj ? `, b ${fTetap(kj, 3)} m` : ''}).
        </p>
        {blokSinarSebenarnya(lyr)}
        {!pasLebar && (zoomBisa ? (
          <button type="button" className={tombolKecil} onClick={() => gantiBenda({ ...p, throwRatio: Math.round(Math.min(zMax, Math.max(zMin, trPas)) * 1e6) / 1e6 })}>
            Zoom pas ke layar (TR {f(trPas, 3)} : 1)
          </button>
        ) : (
          <p className="text-[12px] font-semibold text-amber-700">
            TR {f(trPas, 2)} di luar rentang zoom lensa ({f(zMin, 2)}–{f(zMax, 2)}): pindahkan lensa ke jarak {f(jMin)}–{f(jMax)} m dari layar, atau ganti lensa.
          </p>
        ))}
        {blokMask()}
          {blokGrid(K.ukuranCahaya[p.id]?.lebar ?? sn.lebar, K.ukuranCahaya[p.id]?.tinggi ?? sn.tinggi)}
        {blokKontras(p, false, lyr)}
        {blokBlending}
        {alatAvBoleh('immersive') && <SusunBlending p={p} layar={lyr} K={K} />}
        <ul className="text-[12px] font-semibold space-y-0.5">
          <li className={pasLebar ? 'text-emerald-700' : 'text-amber-700'}>
            {pasLebar ? 'Lebar gambar pas.' : selisih > 0 ? `Gambar melebihi lebar layar ${f(sn.lebar - lyr.w)} m.` : `Gambar kurang ${f(lyr.w - sn.lebar)} m dari lebar layar.`}
          </li>
          <li className={pasTinggi ? 'text-emerald-700' : 'text-amber-700'}>
            {pasTinggi ? 'Gambar di tengah tinggi layar.' : sv > 0
              ? `Gambar ${cm(sv)} terlalu tinggi - turunkan proyektor (drop pole) / lens shift; menunduk membuat gambar trapesium.`
              : `Gambar ${cm(sv)} terlalu rendah - naikkan proyektor / lens shift.`}
          </li>
          {sn.tinggi > lyr.h + BATAS_LUBER && <li className="text-amber-700">Tinggi gambar {f(sn.tinggi)} m lebih besar dari layar {f(lyr.h)} m.</li>}
          {!pasSamping && <li className="text-amber-700">Gambar bergeser {cm(sh)} ke {sh > 0 ? 'kanan' : 'kiri'} - atur pan.</li>}
        </ul>
        {!(pasLebar && pasTinggi && pasSamping && Math.abs(tiltDari(p)) <= 1 && !keluarLayar) && (
          <div className="flex gap-1.5 flex-wrap">
            {!pasTinggi && <button type="button" className={tombolKecil} onClick={() => gantiBenda(tiltKeLayar(p, lyr, ruang))}>Atur tilt otomatis</button>}
            {!pasLebar && zoomBisa && <button type="button" className={tombolKecil} onClick={() => gantiBenda({ ...p, throwRatio: Math.round(Math.min(zMax, Math.max(zMin, trPas)) * 1e6) / 1e6 })}>Pakai throw ratio {f(trPas, 3)}</button>}
            <button type="button" className={tombolKecil} onClick={() => gantiBenda(proyektorKeLayar(p, lyr, k, ruang))}
              title="Proyektor lurus (tanpa keystone), jarak & zoom sesuai lensa, tinggi diatur (drop pole)">Posisikan otomatis (lurus, tanpa keystone)</button>
          </div>
        )}
      </div>
    );
}
