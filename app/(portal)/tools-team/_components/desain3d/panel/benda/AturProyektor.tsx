'use client';
import { useState } from 'react';
import { Angka, f, Pilih, Segmen, Catatan } from '../../../bersama/Ui';
import {
  badanDariKatalog, BATAS_B, BATAS_TR, batasShift, bendaBaru, pasangBadan, SUMBER_LAIN, gantiRasioProyektor, isiDariKatalog, isiDariKatalogLain, geserLensaDari, koreksiJarakDari, lumenDari,
  instalasiBawaan, instalasiDari, type InstalasiProyektor, LABEL_INSTALASI,
  rollDari, offsetLensaDari, type KontenLayar, type PasangProyektor, RASIO_PROYEKTOR, RESOLUSI_PROYEKTOR, type RasioProyektor, type ResolusiProyektor,
  shiftOtomatis, throwRatioDari, warnaSah, warnaSinarProyektor, zoomLensa
} from '../../inti';
import { PilihPanasonic } from '../../../pustaka/PilihPanasonic';
import { PilihMerekLain } from '../../../pustaka/PilihMerekLain';
import { KATALOG_PABRIKAN } from '@/lib/av/proyektor/katalog-pabrikan';
import { RumusLensaPabrikan } from '../../../pustaka/RumusLensaPabrikan';
import type { KonteksAtur } from './konteks';
import { Bagian } from './TabAtur';
import { PenjelasanRasio } from './PenjelasanRasio';

export function AturProyektor({ c }: { c: KonteksAtur }) {
  const { b, kosong, label, onGambar, onUbah, ruang, set, semua } = c;
  const [pesanShift, setPesanShift] = useState<{ id: string; teks: string } | null>(null);
  const proyektor = semua.filter(x => x.jenis === 'proyektor');
  const warnaSinar = warnaSinarProyektor(b, Math.max(0, proyektor.findIndex(x => x.id === b.id)), proyektor.length);
  return (
    <>
      {b.jenis === 'proyektor' && (
        <>
          <Bagian tab="posisi">
          <Segmen label="Pemasangan" nilai={b.pasangProyektor === 'meja' ? 'meja' : b.tanpaTiang ? 'melayang' : 'plafon'} onUbah={(v: PasangProyektor | 'melayang') => {
            const pasang: PasangProyektor = v === 'meja' ? 'meja' : 'plafon', tanpaTiang = v === 'melayang' || undefined;
            if (pasang === (b.pasangProyektor ?? 'plafon')) { onUbah({ ...b, tanpaTiang }); return; }
            const baru = bendaBaru('proyektor', kosong, { pasangProyektor: pasang });
            const namaBawaan = ['Proyektor', 'Proyektor plafon', 'Proyektor portabel'].includes(b.nama);
            onUbah({ ...b, pasangProyektor: pasang, instalasi: instalasiBawaan({ pasangProyektor: pasang }), tanpaTiang, w: baru.w, h: baru.h, d: baru.d, elev: baru.elev, nama: namaBawaan ? baru.nama : b.nama });
          }} opsi={[{ v: 'plafon', l: 'Gantung plafon' }, { v: 'melayang', l: 'Melayang' }, { v: 'meja', l: 'Portabel meja' }]} />
          {b.pasangProyektor !== 'meja' && (
            <Catatan>Melayang = proyektor tanpa tiang & pelat plafon (dipasang ke rangka layar / truss), supaya tampilan tidak terhalang tiang. Bawaan di template immersive, mapping & simulator.</Catatan>
          )}
          <Segmen label="Instalasi (menu Installation proyektor)" nilai={instalasiDari(b)} onUbah={(v: InstalasiProyektor) => set({ instalasi: v })}
            opsi={(['ceiling', 'desktop'] as const).map(v => ({ v, l: LABEL_INSTALASI[v].pendek }))} />
          <Catatan>
            {instalasiDari(b) === 'ceiling'
              ? `Ceiling: badan dipasang terbalik (kaki ke atas, bracket di sisi kaki) - lensa pindah ke sisi seberang & gambar bergeser ke bawah sumbu lensa. Set menu proyektor ke ${LABEL_INSTALASI.ceiling.menu} supaya gambar tidak terbalik.`
              : `Desktop: badan tegak - gambar bergeser ke atas sumbu lensa. Set menu proyektor ke ${LABEL_INSTALASI.desktop.menu}.`}
          </Catatan>
          <div>
            <span className={label}>Pan & tilt</span>
            <div className="grid grid-cols-2 gap-2">
              <Angka label="Pan (kiri-kanan)" nilai={b.rot} satuan="°" step={1}
                onUbah={v => set({ rot: ((Math.round(v * 10) / 10 % 360) + 360) % 360 })} />
              <Angka label="Tilt (naik-turun)" nilai={b.tilt ?? 0} satuan="°" step={0.5} min={-90}
                onUbah={v => v >= -90 && v <= 45 && set({ tilt: Math.round(v * 10) / 10 })} />
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1" role="group" aria-label="Geser pan & tilt 1 derajat">
              {[
                { l: '◀ Pan', t: 'Pan ke kiri 1°', ubah: { rot: (((b.rot + 1) % 360) + 360) % 360 } },
                { l: 'Pan ▶', t: 'Pan ke kanan 1°', ubah: { rot: (((b.rot - 1) % 360) + 360) % 360 } },
                { l: '▲ Tilt', t: 'Tilt naik 1°', ubah: { tilt: Math.min(45, Math.round(((b.tilt ?? 0) + 1) * 10) / 10) } },
                { l: 'Tilt ▼', t: 'Tilt turun 1° (menunduk)', ubah: { tilt: Math.max(-90, Math.round(((b.tilt ?? 0) - 1) * 10) / 10) } },
              ].map(x => (
                <button key={x.l} type="button" title={x.t} aria-label={x.t} onClick={() => set(x.ubah)}
                  className="px-1 py-1.5 rounded-lg text-[11.5px] font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">{x.l}</button>
              ))}
            </div>
            <Catatan>Tilt negatif = menunduk; −90° = tegak lurus ke lantai (proyeksi lantai / immersive). Pan memutar proyektor ke kiri/kanan.</Catatan>
          </div>
          <div>
            <span className={label}>Putar badan · landscape / potret</span>
            <Angka label="Roll (putar di sumbu lensa)" nilai={rollDari(b)} satuan="°" step={1} min={-180}
              onUbah={v => v >= -180 && v <= 180 && set({ roll: Math.round(v * 10) / 10 || undefined })} />
            <div className="mt-1.5 grid grid-cols-4 gap-1" role="group" aria-label="Pilih orientasi proyektor">
              {[{ v: 0, l: 'Landscape 0°' }, { v: 90, l: 'Potret 90°' }, { v: -90, l: 'Potret −90°' }, { v: 180, l: 'Putar 180°' }].map(x => (
                <button key={x.v} type="button" aria-pressed={rollDari(b) === x.v} onClick={() => set({ roll: x.v || undefined })}
                  className={`px-1 py-1.5 rounded-lg text-[11.5px] font-bold border ${rollDari(b) === x.v ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{x.l}</button>
              ))}
            </div>
            <Catatan>
              Roll memutar badan proyektor di sumbu lensanya. 90° = potret, diputar searah jarum jam dilihat dari belakang proyektor; −90° = potret berlawanan arah; 180° = setengah putaran (Ceiling + 180° = badan kembali tegak). Untuk proyektor terbalik di plafon pakai Instalasi Ceiling.
              Saat potret, lebar & tinggi gambar tertukar (16:9 jadi 9:16); isi konten di 3D tetap tegak karena sumber / media server ikut diputar.
              Lens shift & tepi blending tetap mengikuti sisi panel proyektor. Pastikan model mendukung pemasangan potret / 360°.
            </Catatan>
          </div>
          </Bagian>
          <Bagian tab="lensa">
          {(() => {
            const [zMin, zMax] = zoomLensa(b), tr = throwRatioDari(b), tetap = zMax - zMin < 0.005;
            const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
            const setZoom = (v: number) => set({ throwRatio: r6(Math.min(zMax, Math.max(zMin, v))) });
            const manual = { koefRasio: undefined, sumberLensa: undefined, modelProduk: undefined };
            return (
              <div className="rounded-xl border border-slate-200 p-2.5 space-y-2 bg-slate-50/60">
                {KATALOG_PABRIKAN && <>
                  <PilihPanasonic rasio={b.rasioProyektor} sumber={b.sumberLensa} onPakai={(m, l, r, v) => onUbah(pasangBadan(b, {
                    ...isiDariKatalog(b, m, l, r, v), ...badanDariKatalog(b, m.dm, l.pr ?? m.pr, `Panasonic TDC ${v} - ${m.n}`, m.n) }, c.plafon))} />
                  <PilihMerekLain rasio={b.rasioProyektor} sumber={b.sumberLensa} onPakai={(k, m, l, r) => onUbah(pasangBadan(b, {
                    ...isiDariKatalogLain(b, k, m, l, r), ...badanDariKatalog(b, m.dm, l.pr ?? m.pr, `${SUMBER_LAIN[k.merek].singkat} ${k.versi} - ${m.n}`, m.n) }, c.plafon))} />
                </>}
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Zoom lensa{b.sumberLensa ? ` · ${b.sumberLensa}` : ''}</p>
                <div className="grid grid-cols-3 gap-2">
                  <Angka label="TR terlebar" nilai={zMin} step={0.01} onUbah={v => v >= 0.1 && v <= BATAS_TR && set({ ...manual, trMin: r6(v), trMax: Math.max(v, b.trMax ?? zMax), throwRatio: Math.max(v, tr) })} />
                  <Angka label="TR terpanjang" nilai={zMax} step={0.01} onUbah={v => v >= 0.1 && v <= BATAS_TR && set({ ...manual, trMax: r6(v), trMin: Math.min(v, b.trMin ?? zMin), throwRatio: Math.min(v, tr) })} />
                  <Angka label="TR dipakai" nilai={tr} step={0.01} onUbah={v => v >= 0.1 && v <= BATAS_TR && (tetap ? set({ ...manual, throwRatio: r6(v), trMin: r6(v), trMax: r6(v) }) : setZoom(v))} />
                </div>
                {!tetap && (
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setZoom(tr - 0.05)} title="Zoom out - gambar membesar (wide)" aria-label="Zoom out, gambar membesar"
                      className="h-8 w-9 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-50">−</button>
                    <input type="range" min={zMin} max={zMax} step={0.01} value={tr} aria-label="Zoom lensa (throw ratio)"
                      onChange={e => setZoom(Number(e.target.value))} className="flex-1 accent-blue-700" />
                    <button type="button" onClick={() => setZoom(tr + 0.05)} title="Zoom in - gambar mengecil (tele)" aria-label="Zoom in, gambar mengecil"
                      className="h-8 w-9 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-50">+</button>
                  </div>
                )}
                <Catatan>
                  {tetap ? 'Lensa tetap (tanpa zoom) - isi TR terlebar & terpanjang dari datasheet bila lensanya zoom.'
                    : `Zoom ${f(zMax / zMin, 2)}× (TR ${f(zMin, 3)} - ${f(zMax, 3)} : 1, relatif lebar gambar rasio ${b.rasioProyektor ?? '16:9'}). − = gambar membesar (wide), + = gambar mengecil (tele).`}
                </Catatan>
                <div className="grid grid-cols-2 gap-2">
                  <Angka label="Koreksi b wide" nilai={b.koreksiJarak ?? 0} satuan="m" step={0.001} min={-BATAS_B}
                    onUbah={v => v >= -BATAS_B && v <= BATAS_B && set({ ...manual, koreksiJarak: r6(v) || undefined })} />
                  <Angka label="Koreksi b tele" nilai={b.koreksiJarakTele ?? b.koreksiJarak ?? 0} satuan="m" step={0.001} min={-BATAS_B}
                    onUbah={v => v >= -BATAS_B && v <= BATAS_B && set({ ...manual, koreksiJarakTele: r6(v) })} />
                </div>
                <Catatan>Rumus jarak lempar lensa L = TR × lebar − b, b di ujung wide & tele (kalkulator Panasonic menyimpan keduanya; di antaranya ikut zoom - sekarang {f(koreksiJarakDari(b), 6)} m). Contoh PT-MZ882 lensa standar: TR 1,639 b 0,055 (wide) - TR 2,788 b 0,048 (tele). Kosong / 0 = L = TR × lebar.</Catatan>
                <RumusLensaPabrikan onPakai={(ujung, trBaru, bBaru) => set(ujung === 'min'
                  ? { ...manual, trMin: trBaru, trMax: Math.max(trBaru, b.trMax ?? zMax), throwRatio: Math.max(trBaru, Math.min(tr, b.trMax ?? zMax)), koreksiJarak: bBaru || undefined }
                  : { ...manual, trMax: trBaru, trMin: Math.min(trBaru, b.trMin ?? zMin), throwRatio: Math.min(trBaru, Math.max(tr, b.trMin ?? zMin)), koreksiJarakTele: bBaru })} />
                {!koreksiJarakDari(b) && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11.5px] leading-snug text-amber-800">
                    Koreksi b belum diisi - jarak lempar bisa selisih dari kalkulator pabrikan. Isi dari datasheet lensa / Pustaka.
                  </p>
                )}
              </div>
            );
          })()}
          <div className="rounded-xl border border-slate-200 p-2.5 space-y-2 bg-slate-50/60">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Lens shift</p>
              {b.offsetTetap === undefined && (
                <span className="flex items-center gap-3">
                  {ruang && semua.some(x => x.jenis === 'layar') && (
                    <button type="button" title="Posisi, pan, tilt & zoom tetap - lens shift diatur supaya gambar tepat di tengah layar (dalam batas lensa)"
                      onClick={() => {
                        const h = shiftOtomatis(b, semua, ruang);
                        if (!h) { setPesanShift({ id: b.id, teks: 'Tidak ada layar di depan lensa - arahkan proyektor ke layar terlebih dahulu.' }); return; }
                        set({ offsetLensa: h.offsetLensa, geserLensaH: h.geserLensaH });
                        const cm = (m: number) => Math.round(Math.abs(m) * 100);
                        const sisa = [cm(h.sisaV) >= 1 ? `${cm(h.sisaV)} cm terlalu ${h.sisaV > 0 ? 'tinggi' : 'rendah'}` : '', cm(h.sisaH) >= 1 ? `${cm(h.sisaH)} cm ke ${h.sisaH > 0 ? 'kanan' : 'kiri'}` : ''].filter(Boolean);
                        setPesanShift({ id: b.id, teks: sisa.length ? `Batas lens shift lensa tidak cukup: gambar masih ${sisa.join(' & ')} dari tengah layar - geser proyektor atau pakai tilt.` : '' });
                      }} className="text-[11.5px] font-bold text-blue-700 hover:underline">Otomatis ke layar</button>
                  )}
                  {(offsetLensaDari(b) !== 0 || geserLensaDari(b) !== 0) && (
                    <button type="button" onClick={() => set({ offsetLensa: 0, geserLensaH: 0 })} className="text-[11.5px] font-bold text-blue-700 hover:underline">Ke tengah (0%)</button>
                  )}
                </span>
              )}
            </div>
            {b.offsetTetap !== undefined ? (
              <div className="grid grid-cols-3 gap-2 items-end">
                <p className="col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] leading-snug text-slate-700">
                  Tanpa lens shift - pusat gambar tetap {f(b.offsetTetap * 100, 1)}% tinggi gambar dari sumbu lensa.{' '}
                  <button type="button" onClick={() => set({ offsetTetap: undefined })} className="font-bold text-blue-700 hover:underline">Lepas kunci</button>
                </p>
                <Angka label="Lumen" nilai={lumenDari(b)} satuan="lm" step={100} onUbah={v => v >= 100 && v <= 100000 && set({ lumen: Math.round(v) })} />
              </div>
            ) : (
            <div className="grid grid-cols-3 gap-2">
              <Angka label="Vertikal" nilai={Math.round(offsetLensaDari(b) * 100)} satuan="%" step={1} min={-50}
                onUbah={v => v >= -50 && v <= 150 && set({ offsetLensa: v / 100 })} />
              <Angka label="Horizontal" nilai={Math.round(geserLensaDari(b) * 100)} satuan="%" step={1} min={-60}
                onUbah={v => v >= -60 && v <= 60 && set({ geserLensaH: v / 100 })} />
              <Angka label="Lumen" nilai={lumenDari(b)} satuan="lm" step={100} onUbah={v => v >= 100 && v <= 100000 && set({ lumen: Math.round(v) })} />
            </div>
            )}
            {b.offsetTetap === undefined && (() => {
              const bs = batasShift(b);
              const persen = (v: number | null) => (v === null ? undefined : Math.round(v * 100));
              const poligon = !!b.poligonShift?.length;
              const isi = (k: 'shiftAtasMaks' | 'shiftBawahMaks' | 'shiftHMaks', v: number | undefined) => {
                if (v !== undefined && (v < 0 || v > (k === 'shiftHMaks' ? 100 : 150))) return;
                const kini = { shiftAtasMaks: bs.atas ?? undefined, shiftBawahMaks: bs.bawah ?? undefined, shiftHMaks: bs.h ?? undefined };
                set({ ...(poligon ? { ...kini, poligonShift: undefined } : {}), [k]: v === undefined ? undefined : v / 100 });
              };
              const kotak = (label: string, k: 'shiftAtasMaks' | 'shiftBawahMaks' | 'shiftHMaks', v: number | null) => (
                <Angka label={label} nilai={persen(v) ?? NaN} satuan="%" step={1} placeholder="bebas" onUbah={x => isi(k, x)} onKosong={() => isi(k, undefined)} />
              );
              return (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {kotak('Batas atas', 'shiftAtasMaks', bs.atas)}
                    {kotak('Batas bawah', 'shiftBawahMaks', bs.bawah)}
                    {kotak('Batas kiri-kanan', 'shiftHMaks', bs.h)}
                  </div>
                  <Catatan>
                    {poligon
                      ? 'Batas dari kalkulator Panasonic (daerah segi delapan lensa): shift vertikal & horizontal penuh tidak bisa bersamaan. Mengubah angka = batas manual.'
                      : bs.ada ? 'Batas lensa dari datasheet / Pustaka. 0 = tidak bisa shift ke arah itu, kosong = tidak dibatasi.'
                        : 'Batas lensa belum diisi - pilih model Panasonic / produk Pustaka, atau isi dari datasheet (VS atas / bawah, HS kiri-kanan).'}
                  </Catatan>
                  {pesanShift?.id === b.id && pesanShift.teks && <p className="text-[12px] font-semibold text-amber-800">{pesanShift.teks}</p>}
                  {(bs.lewatV || bs.lewatH) && (
                    <p className="text-[12px] font-semibold text-rose-700">
                      Lens shift melebihi kemampuan lensa ({bs.lewatV
                        ? `vertikal ${Math.round(offsetLensaDari(b) * 100)}% di luar +${persen(bs.atas) ?? '∞'}/−${persen(bs.bawah) ?? '∞'}%`
                        : ''}{bs.lewatV && bs.lewatH ? '; ' : ''}{bs.lewatH ? `horizontal ${Math.round(geserLensaDari(b) * 100)}% di luar ±${persen(bs.h)}%` : ''}) - geser proyektor atau pakai tilt.
                    </p>
                  )}
                  {bs.lewatGabungan && (
                    <p className="text-[12px] font-semibold text-rose-700">
                      Kombinasi lens shift vertikal {Math.round(offsetLensaDari(b) * 100)}% + horizontal {Math.round(geserLensaDari(b) * 100)}% di luar daerah lensa (sudut segi delapan) - kurangi salah satu, geser proyektor, atau pakai tilt.
                    </p>
                  )}
                </>
              );
            })()}
            <Pilih label="Resolusi panel (native)" nilai={b.resolusiProyektor ?? ''}
              onUbah={(v: string) => set({ resolusiProyektor: RESOLUSI_PROYEKTOR[v as ResolusiProyektor] ? v as ResolusiProyektor : undefined })}
              opsi={[
                { v: '', l: 'Belum diisi (panel = rasio sinyal, acuan 1920 px)' },
                ...(Object.keys(RESOLUSI_PROYEKTOR) as ResolusiProyektor[]).map(k => ({ v: k, l: `${RESOLUSI_PROYEKTOR[k].label} (${RESOLUSI_PROYEKTOR[k].rasio})` })),
              ]} />
            <Segmen label="Rasio sinyal (aspect ratio)" nilai={b.rasioProyektor ?? '16:9'}
              onUbah={(v: RasioProyektor) => set(gantiRasioProyektor(b, v))}
              opsi={(Object.keys(RASIO_PROYEKTOR) as RasioProyektor[]).map(k => ({ v: k, l: k }))} />
            <PenjelasanRasio b={b} semua={semua} ruang={ruang} />
            <Catatan>
              Vertikal = geser pusat gambar dalam % tinggi gambar (relatif badan proyektor; Instalasi Ceiling = terbalik, jadi + bergeser ke bawah): 0% = tepat di sumbu lensa,
              50% = tepi gambar sejajar lensa (umum pada proyektor tanpa lens shift). Horizontal = % lebar gambar, + ke kanan.
              Batas = kemampuan lens shift lensa dari datasheet (Panasonic: VS1 / VS2 / HS); 0 = tidak dibatasi.
            </Catatan>
          </div>
          </Bagian>
          <Bagian tab="tampilan">
          <div>
            <Pilih label="Konten yang diproyeksikan" nilai={b.konten ?? 'pola'} onUbah={(v: KontenLayar) => (v === 'gambar' ? onGambar() : set({ konten: v }))}
              opsi={[
                { v: 'pola', l: 'Pola uji' }, { v: 'putih', l: 'Putih penuh (cek kecerahan & keseragaman)' }, { v: 'dashboard', l: 'Dashboard / grafik' },
                { v: 'cctv', l: 'CCTV' }, { v: 'desktop', l: 'Home screen / presentasi' }, { v: 'gambar', l: 'Gambar unggahan...' }, { v: 'mati', l: 'Mati (proyektor padam)' },
              ] as { v: KontenLayar; l: string }[]} />
            <Catatan>
              Konten berasal dari proyektor, bukan dari layar (layar proyektor hanya permukaan putih / abu-abu).
              Gambar tampil selama &quot;Sinar proyektor&quot; aktif (menu Tampilan): diproyeksikan dari lensa (lens shift, keystone & lengkung layar ikut),
              terang dari lumen dibanding cahaya ruangan (lampu & jendela), gain layar, bayangan benda & warna permukaan asli.
              &quot;Sinar nyata&quot; hanya mengubah gaya sinar di udara (nyata / warna penanda). Centang Grid sinar = pola grid uji.
            </Catatan>
          </div>
          <div>
            <span className={label}>Warna sinar</span>
            <div className="flex items-center gap-2">
              <input type="color" aria-label="Warna sinar proyektor" value={warnaSinar} onChange={e => set({ warnaSinar: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer" />
              <span className="text-[12px] font-mono text-slate-700">{warnaSah(b.warnaSinar) ?? 'otomatis'}</span>
              {warnaSah(b.warnaSinar) && (
                <button type="button" onClick={() => set({ warnaSinar: undefined })}
                  className="ml-auto px-2 py-1 rounded-lg text-[11.5px] font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">Otomatis</button>
              )}
            </div>
            <Catatan>Hanya untuk tampilan rancangan: tiap proyektor beda warna supaya bidang yang disinarinya mudah dibedakan (area tumpang tindih tampak bercampur).</Catatan>
          </div>
          </Bagian>
        </>
      )}
    </>
  );
}
