import { useMemo, useState } from 'react';
import { bertumpuk, jepit, jumlahLanRancangan, type JenisRancangan, MAKS_RAK, nomorLan, type PanelRancangan, portLan, type PortRancangan, tambahPort, urutkanLan } from '@/lib/av/led/panel-rancangan';

const TANPA: ReadonlySet<number> = new Set();

export function usePerancang(awal: PanelRancangan) {
  const [riwayat, setRiwayat] = useState<PanelRancangan[]>([awal]);
  const [posisi, setPosisi] = useState(0);
  const [pilihan, setPilihan] = useState<ReadonlySet<number>>(TANPA);
  const [geser, setGeser] = useState<PanelRancangan | null>(null);
  const [pesan, setPesan] = useState('');
  const [ketikan, setKetikan] = useState('');
  const kini = riwayat[posisi], panel = geser ?? kini;

  const catat = (p: PanelRancangan, pilih: ReadonlySet<number> = pilihan, sambung = '') => {
    setGeser(null); setPilihan(pilih); setPesan('');
    if (JSON.stringify(p) === JSON.stringify(kini)) return;
    setKetikan(sambung);
    if (sambung && sambung === ketikan) { setRiwayat([...riwayat.slice(0, posisi), p]); return; }
    setRiwayat([...riwayat.slice(0, posisi + 1), p].slice(-80));
    setPosisi(Math.min(posisi + 1, 79));
  };
  const lompat = (n: number) => { if (n >= 0 && n < riwayat.length) { setPosisi(n); setKetikan(''); setPilihan(TANPA); setGeser(null); setPesan(''); } };
  const ubahTerpilih = (p: PanelRancangan, fn: (q: PortRancangan) => PortRancangan) => ({ ...p, port: p.port.map((q, i) => (pilihan.has(i) ? jepit(fn(q), p.rak) : q)) });

  const pindah = (dx: number, dy: number, selesai = true) => {
    const p = ubahTerpilih(kini, q => ({ ...q, x: q.x + dx, y: q.y + dy }));
    if (selesai) catat(p); else setGeser(p);
  };
  const tambah = (j: JenisRancangan, label: string, jumlah: number) => {
    const { panel: p, kurang } = tambahPort(kini, { j, label }, jumlah);
    catat(p, new Set(p.port.map((_, i) => i).slice(kini.port.length)));
    if (kurang) setPesan(`${kurang} colokan tidak muat. Tambah tinggi panel atau rapikan terlebih dahulu yang sudah ada.`);
  };
  const salin = () => {
    let p = kini;
    for (const i of pilihan) p = tambahPort(p, kini.port[i]).panel;
    catat(p, new Set(p.port.map((_, i) => i).slice(kini.port.length)));
    if (p.port.length - kini.port.length < pilihan.size) setPesan('Sebagian salinan tidak muat di panel.');
  };
  const hapus = () => { if (pilihan.size) catat({ ...kini, port: kini.port.filter((_, i) => !pilihan.has(i)) }, TANPA); };
  const ubahLabel = (label: string) => catat(ubahTerpilih(kini, q => ({ ...q, label })), pilihan, [...pilihan].join());
  const ubahNomor = (i: number, nomor: number) => {
    const j = kini.port.findIndex((q, k) => portLan(q) && nomorLan(kini, k) === nomor);
    if (j < 0 || j === i) return;
    const port = [...kini.port];
    [port[i], port[j]] = [port[j], port[i]];
    catat({ ...kini, port }, new Set([j]));
  };
  const ubahRak = (rak: number) => { const r = Math.min(MAKS_RAK, Math.max(1, rak)); catat({ rak: r, port: kini.port.map(q => jepit(q, r)) }); };

  const lan = jumlahLanRancangan(panel);
  const tumpuk = useMemo(() => bertumpuk(panel), [panel]);
  return {
    panel, lan, tumpuk, pilihan, setPilihan, pesan, pindah, tambah, salin, hapus, ubahLabel, ubahNomor, ubahRak,
    ganti: (p: PanelRancangan) => catat(p, TANPA), urutkan: () => catat(urutkanLan(kini), TANPA), batalGeser: () => setGeser(null),
    pilihSemua: () => setPilihan(new Set(kini.port.keys())), undo: () => lompat(posisi - 1), redo: () => lompat(posisi + 1),
    bisaUndo: posisi > 0, bisaRedo: posisi < riwayat.length - 1, berubah: JSON.stringify(kini) !== JSON.stringify(awal),
  };
}

export type Perancang = ReturnType<typeof usePerancang>;
