import { readFileSync } from 'fs';
import { tebakTemplat } from '../lib/sld/katalog/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info?: unknown) => {
  if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info ?? ''); }
};
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const K = 'app/(portal)/tools-team/_components/';

(async () => {
  const sasaran = new EventTarget();
  Object.assign(globalThis, { window: sasaran });
  const { kirimKeAlat } = await import(`../${K}bersama/antar-alat`);

  console.log('1. Kirim antar alat');
  const acara: string[] = [];
  sasaran.addEventListener('tools-team:antar-alat', e => acara.push((e as CustomEvent<{ alat: string }>).detail.alat));
  cek('barang kosong / qty 0 tidak dikirim', kirimKeAlat('sld', { sumber: 'x', barang: [{ nama: ' ', qty: 1 }, { nama: 'A', qty: 0 }] }) === 0 && acara.length === 0);
  cek('barang sah dikirim + acara buka alat', kirimKeAlat('cekbarang', { sumber: 'x', barang: [{ nama: 'Speaker', qty: 4 }, { nama: 'Kabel', qty: '±12 m' }] }) === 2 && acara.join() === 'cekbarang');

  console.log('\n2. Perangkat dari LED / videowall dikenali katalog SLD');
  cek('layar LED', tebakTemplat('LED Screen 1 Absen A2.6') === 'led', tebakTemplat('LED Screen 1 Absen A2.6'));
  cek('sending box Novastar', tebakTemplat('Novastar VX1000') === 'sending-box', tebakTemplat('Novastar VX1000'));
  cek('videowall', tebakTemplat('Videowall 3 × 3 Samsung VM55B') === 'videowall', tebakTemplat('Videowall 3 × 3 Samsung VM55B'));
  cek('controller videowall', tebakTemplat('Video wall controller 4 input × 9 output') === 'videoprocessor', tebakTemplat('Video wall controller 4 input × 9 output'));
  cek('IFP', tebakTemplat('Interactive flat panel 75"') === 'ifp', tebakTemplat('Interactive flat panel 75"'));

  console.log('\n3. Tombol lanjutan terpasang di tiap alat');
  cek('LED: BOM ke SLD & Checklist', /<KirimAlat sumber="BOM LED Configurator"[^>]*sld=\{keSld\}/.test(baca(`${K}led/panel/KartuBom.tsx`)));
  cek('Videowall / IFP: BOM ke SLD & Checklist', baca(`${K}av/KalkulatorDisplay.tsx`).includes('<KirimAlat sumber={`BOM ${judulAlat}`}'));
  cek('Desain 3D: BOM ke Checklist Barang', baca(`${K}desain3d/panel/alat/MenuEkspor.tsx`).includes("kirimKeAlat('cekbarang'"));
  cek('SLD: BOQ ke Checklist Barang', baca(`${K}SLD.tsx`).includes("kirimKeAlat('cekbarang'"));
  cek('SLD & Checklist menerima titipan', baca(`${K}SLD.tsx`).includes("useTitipan('sld'") && baca(`${K}checklist-barang/useChecklistBarang.ts`).includes("useTitipan('cekbarang'"));
  cek('halaman membuka alat tujuan', baca('app/(portal)/tools-team/page.tsx').includes('useBukaAlat(pilih)'));

  console.log('\n4. Gambar Kalkulator AV ikut ekspor');
  for (const [f, k] of [['KalkulatorLayar', 'pandang'], ['KalkulatorRak', 'rak'], ['audio/AudioSpeaker', 'denah-speaker'], ['KalkulatorDisplay', 'videowall'], ['KalkulatorProyektor', 'lempar']]) {
    cek(`${f} → seksi gambar "${k}"`, baca(`${K}av/${f}.tsx`).includes(`'${k}'`) && baca(`${K}av/${f}.tsx`).includes('seksiGambar('));
  }

  console.log(`\n${lulus} lulus, ${gagal} gagal`);
  process.exit(gagal ? 1 : 0);
})();
