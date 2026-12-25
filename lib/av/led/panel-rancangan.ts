import { esc } from '@/lib/umum/teks-aman';
import { bentuk, HURUF_PANEL, type JenisKonektor, LEBAR_KONEKTOR, type PanelController, type TandaPort } from './panel-controller';

export type JenisRancangan = JenisKonektor | 'teks';
export interface PortRancangan { j: JenisRancangan; x: number; y: number; label: string }
export interface PanelRancangan { rak: number; port: PortRancangan[] }

export const LEBAR_PANEL = 760;
export const MAKS_PORT_PANEL = 160;
export const MAKS_RAK = 9;
const MAKS_LABEL = 24, BARIS = 36, AWAL_X = 12, AWAL_Y = 13, TINGGI_PORT = 20;

export const tinggiPanel = (rak: number) => rak * 70 + 14;

export const JENIS_PORT: { j: JenisRancangan; nama: string; label: string }[] = [
  { j: 'rj45', nama: 'LAN LED', label: '' }, { j: 'rj45-neutrik', nama: 'LAN LED Neutrik', label: '' }, { j: 'opt', nama: 'Fiber (OPT)', label: 'OPT' },
  { j: 'hdmi', nama: 'HDMI', label: 'HDMI' }, { j: 'dp', nama: 'DisplayPort', label: 'DP' }, { j: 'dvi', nama: 'DVI', label: 'DVI' },
  { j: 'bnc', nama: 'SDI / BNC', label: 'SDI' }, { j: 'lan', nama: 'LAN kontrol', label: 'ETHERNET' }, { j: 'usb-a', nama: 'USB-A', label: 'USB' },
  { j: 'usb-b', nama: 'USB-B', label: 'USB' }, { j: 'audio', nama: 'Audio', label: 'AUDIO' }, { j: 'serial', nama: 'Serial / RS232', label: 'RS232' },
  { j: 'sensor', nama: 'Sensor cahaya', label: 'SENSOR' }, { j: 'ir', nama: 'Infrared', label: 'IR' }, { j: 'ac', nama: 'Listrik', label: 'AC 100–240V' },
  { j: 'teks', nama: 'Tulisan', label: 'TULISAN' },
];
const JENIS = new Set<string>(JENIS_PORT.map(x => x.j));

export const portLan = (p: PortRancangan) => p.j === 'rj45' || p.j === 'rj45-neutrik';
export const jumlahLanRancangan = (p: PanelRancangan) => p.port.filter(portLan).length;
export const nomorLan = (p: PanelRancangan, i: number) => (portLan(p.port[i]) ? p.port.slice(0, i + 1).filter(portLan).length : 0);

const lebarTeks = (s: string, huruf: number) => s.length * huruf;
export const lebarPort = (p: PortRancangan) => (p.j === 'teks' ? Math.max(16, lebarTeks(p.label, 6)) : LEBAR_KONEKTOR[p.j]);
export const tinggiPort = (p: PortRancangan) => (p.j === 'teks' ? 14 : p.j === 'rj45-neutrik' ? 26 : TINGGI_PORT);

const batas = (n: number, min: number, maks: number) => Math.round(Math.min(Math.max(n, min), Math.max(min, maks)));
export const jepit = (p: PortRancangan, rak: number): PortRancangan => ({
  ...p, x: batas(p.x, 4, LEBAR_PANEL - 4 - lebarPort(p)), y: batas(p.y, p.j === 'teks' ? 2 : 10, tinggiPanel(rak) - tinggiPort(p) - (p.j === 'teks' ? 2 : portLan(p) ? 11 : 4)),
});

export function bersihkanRancangan(x: unknown): PanelRancangan | null {
  const o = x as { rak?: unknown; port?: unknown } | null;
  if (!o || typeof o !== 'object' || typeof o.rak !== 'number' || !Number.isFinite(o.rak) || !Array.isArray(o.port)) return null;
  const rak = batas(o.rak, 1, MAKS_RAK);
  const port: PortRancangan[] = [];
  for (const q of o.port.slice(0, MAKS_PORT_PANEL) as (Partial<PortRancangan> | null)[]) {
    if (!q || !JENIS.has(q.j as string) || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue;
    port.push(jepit({ j: q.j!, x: q.x!, y: q.y!, label: typeof q.label === 'string' ? q.label.slice(0, MAKS_LABEL) : '' }, rak));
  }
  return port.length ? { rak, port } : null;
}

interface Kotak { x: number; y: number; w: number; h: number }
const kotakSel = (p: PortRancangan): Kotak => {
  const w = lebarPort(p), l = p.j === 'teks' ? w : Math.max(w, lebarTeks(p.label, 4.6));
  return { x: p.x - (l - w) / 2, y: p.j === 'teks' ? p.y : p.y - 9, w: l, h: p.j === 'teks' ? 14 : BARIS - 1 };
};
const bertemu = (a: Kotak, b: Kotak, jarak: number) => a.x < b.x + b.w + jarak && b.x < a.x + a.w + jarak && a.y < b.y + b.h && b.y < a.y + a.h;

export function tempatKosong(p: PanelRancangan, baru: Pick<PortRancangan, 'j' | 'label'>): PortRancangan | null {
  const terisi = p.port.map(kotakSel), w = lebarPort({ ...baru, x: 0, y: 0 });
  const l = baru.j === 'teks' ? w : Math.max(w, lebarTeks(baru.label, 4.6));
  for (let y = AWAL_Y; y + BARIS - 9 <= tinggiPanel(p.rak); y += BARIS) {
    for (let kiri = AWAL_X; kiri + l <= LEBAR_PANEL - 8; kiri += 2) {
      const calon: PortRancangan = { j: baru.j, x: Math.round(kiri + (l - w) / 2), y, label: baru.label };
      if (!terisi.some(k => bertemu(kotakSel(calon), k, 5))) return calon;
    }
  }
  return null;
}

export function tambahPort(p: PanelRancangan, baru: Pick<PortRancangan, 'j' | 'label'>, jumlah = 1): { panel: PanelRancangan; kurang: number } {
  let panel = p, kurang = 0;
  for (let i = 0; i < jumlah; i++) {
    const label = jumlah > 1 && baru.label && baru.j !== 'teks' ? `${baru.label} ${i + 1}`.slice(0, MAKS_LABEL) : baru.label;
    const letak = panel.port.length < MAKS_PORT_PANEL ? tempatKosong(panel, { j: baru.j, label }) : null;
    if (!letak) { kurang++; continue; }
    panel = { ...panel, port: [...panel.port, letak] };
  }
  return { panel, kurang };
}

export function bertumpuk(p: PanelRancangan): Set<number> {
  const k = p.port.map(q => ({ x: q.x, y: q.y, w: lebarPort(q), h: tinggiPort(q) })), hasil = new Set<number>();
  for (let a = 0; a < k.length; a++) for (let b = a + 1; b < k.length; b++) if (bertemu(k[a], k[b], 0)) { hasil.add(a); hasil.add(b); }
  return hasil;
}

export function urutkanLan(p: PanelRancangan): PanelRancangan {
  const lan = p.port.filter(portLan).sort((a, b) => (Math.abs(a.y - b.y) > 10 ? a.y - b.y : a.x - b.x));
  return { ...p, port: p.port.map(q => (portLan(q) ? lan.shift()! : q)) };
}

export function dariPanelResmi(r: PanelController): PanelRancangan {
  const isi = r.kelompok.flatMap(k => k.isi.flatMap(q => {
    const lan = k.judul === 'Output' && (q.jenis === 'rj45' || q.jenis === 'rj45-neutrik'), n = q.jumlah ?? 1;
    return Array.from({ length: n }, (_, i) => ({ j: q.jenis, label: lan ? '' : `${q.label}${n > 1 ? ` ${i + 1}` : ''}`.slice(0, MAKS_LABEL) }));
  }));
  for (let rak = Math.max(1, parseInt(r.rak, 10) || 1); ; rak++) {
    let panel: PanelRancangan = { rak, port: [] }, kurang = 0;
    for (const q of isi) { const h = tambahPort(panel, q); panel = h.panel; kurang += h.kurang; }
    if (!kurang || rak >= MAKS_RAK) return panel;
  }
}

export function rancanganAwal(port: number): PanelRancangan {
  const rak = port > 40 ? 2 : 1;
  const a = tambahPort({ rak, port: [] }, { j: 'rj45', label: '' }, Math.min(port, 100)).panel;
  return tambahPort(a, { j: 'ac', label: 'AC 100–240V' }).panel;
}

export function svgPort(p: PortRancangan, nomor: number, tanda: TandaPort | null): string {
  if (p.j === 'teks') return `<text x="${p.x}" y="${p.y + 10}" font-size="9" font-weight="800" fill="#e2e8f0" letter-spacing="0.4" ${HURUF_PANEL}>${esc(p.label)}</text>`;
  const t = p.x + lebarPort(p) / 2;
  const atas = tanda ? `<text x="${t}" y="${p.y - 3}" font-size="9" font-weight="800" text-anchor="middle" fill="${tanda.warna}" stroke="#334155" stroke-width="2.5" paint-order="stroke" ${HURUF_PANEL}>${esc(tanda.label)}</text>`
    : p.label ? `<text x="${t}" y="${p.y - 3}" font-size="7.5" text-anchor="middle" fill="#e2e8f0" ${HURUF_PANEL}>${esc(p.label)}</text>` : '';
  return bentuk(p.j, p.x, p.y, tanda) + atas
    + (nomor ? `<text x="${t}" y="${p.y + tinggiPort(p) + 8.5}" font-size="8" text-anchor="middle" fill="#cbd5e1" ${HURUF_PANEL}>${nomor}</text>` : '');
}

export function svgPanelRancangan(p: PanelRancangan, judul: string, merek: string, tandaLan: Map<number, TandaPort>): string {
  const ATAS = 40, H = tinggiPanel(p.rak), W = LEBAR_PANEL + 12;
  const isi = p.port.map((q, i) => { const n = nomorLan(p, i); return svgPort(q, n, n ? tandaLan.get(n) ?? null : null); }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${ATAS + H + 8}" viewBox="0 0 ${W} ${ATAS + H + 8}">`
    + `<text x="10" y="16" font-size="12" font-weight="800" fill="#0f172a" ${HURUF_PANEL}>${esc(judul)}</text>`
    + `<text x="10" y="31" font-size="9.5" fill="#64748b" ${HURUF_PANEL}>${esc(['Tampak belakang', merek, `${p.rak}U`].filter(Boolean).join(' · '))}</text>`
    + `<rect x="6" y="${ATAS}" width="${LEBAR_PANEL}" height="${H}" rx="6" fill="#334155" stroke="#0f172a" stroke-width="1.5"/><g transform="translate(6 ${ATAS})">${isi}</g></svg>`;
}
