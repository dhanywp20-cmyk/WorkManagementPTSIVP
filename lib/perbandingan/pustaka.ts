import type { Bahasa } from './inti';

export const MAKS_PUSTAKA = 300;

export interface RingkasPustaka {
  id: string; judul: string; kategori: string; bahasa: Bahasa; produk: { merek: string; nama: string }[];
  dibuat_nama: string | null; diverifikasi_nama: string | null; diverifikasi_at: string | null; created_at: string;
}

const teks = (v: unknown, maks = 200) => (typeof v === 'string' ? v.trim().slice(0, maks) : '');
const atauNull = (v: unknown) => teks(v) || null;

export function ringkasPustaka(r: Record<string, unknown>): RingkasPustaka {
  const produk = Array.isArray(r.produk) ? r.produk.slice(0, 6) : [];
  return {
    id: teks(r.id, 64), judul: teks(r.judul), kategori: teks(r.kategori, 120), bahasa: r.bahasa === 'id' ? 'id' : 'en',
    produk: produk.map(p => ({ merek: teks((p as Record<string, unknown>)?.merek, 80), nama: teks((p as Record<string, unknown>)?.nama, 120) })).filter(p => p.nama),
    dibuat_nama: atauNull(r.dibuat_nama), diverifikasi_nama: atauNull(r.diverifikasi_nama), diverifikasi_at: atauNull(r.diverifikasi_at), created_at: teks(r.created_at, 40),
  };
}

const normal = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function saringPustaka(daftar: RingkasPustaka[], o: { cari?: string; kategori?: string; bahasa?: Bahasa | '' }): RingkasPustaka[] {
  const kata = normal(o.cari ?? '').split(/\s+/).filter(Boolean);
  return daftar.filter(r => {
    if (o.kategori && r.kategori !== o.kategori) return false;
    if (o.bahasa && r.bahasa !== o.bahasa) return false;
    if (!kata.length) return true;
    const isi = normal([r.judul, r.kategori, ...r.produk.flatMap(p => [p.merek, p.nama])].join(' '));
    return kata.every(k => isi.includes(k));
  });
}

export function kategoriPustaka(daftar: RingkasPustaka[]): { v: string; n: number }[] {
  const n = new Map<string, number>();
  for (const r of daftar) if (r.kategori) n.set(r.kategori, (n.get(r.kategori) ?? 0) + 1);
  return [...n].map(([v, c]) => ({ v, n: c })).sort((a, b) => b.n - a.n || a.v.localeCompare(b.v));
}
