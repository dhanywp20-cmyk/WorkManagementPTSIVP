'use client';

export type PetaFotoCek = Record<string, string[]>;

export const MAKS_FOTO = 4;
const DB = 'tools-team-cekbarang', TOKO = 'foto', SISI = 1280, MUTU = 0.74;

function buka(): Promise<IDBDatabase> {
  return new Promise((ok, gagal) => {
    if (typeof indexedDB === 'undefined') { gagal(new Error('IndexedDB tidak tersedia')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(TOKO)) r.result.createObjectStore(TOKO); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error ?? new Error('IndexedDB gagal dibuka'));
  });
}

async function transaksi<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => () => T): Promise<T> {
  const db = await buka();
  try {
    return await new Promise<T>((ok, gagal) => {
      const t = db.transaction(TOKO, mode);
      const hasil = f(t.objectStore(TOKO));
      t.oncomplete = () => ok(hasil());
      t.onerror = () => gagal(t.error ?? new Error('IndexedDB gagal'));
      t.onabort = () => gagal(t.error ?? new Error('Penyimpanan foto penuh'));
    });
  } finally { db.close(); }
}

export const muatSemuaFoto = () => transaksi<PetaFotoCek>('readonly', s => {
  const k = s.getAllKeys(), v = s.getAll();
  return () => {
    const peta: PetaFotoCek = {};
    k.result.forEach((x, i) => {
      const isi = v.result[i];
      if (typeof x === 'string' && Array.isArray(isi)) peta[x] = isi.filter((u): u is string => typeof u === 'string').slice(0, MAKS_FOTO);
    });
    return peta;
  };
});

export const simpanFotoItem = (id: string, foto: string[]) =>
  transaksi('readwrite', s => { if (foto.length) s.put(foto.slice(0, MAKS_FOTO), id); else s.delete(id); return () => undefined; });

export const kosongkanSemuaFoto = () => transaksi('readwrite', s => { s.clear(); return () => undefined; });

export const pangkasFoto = (sisa: Set<string>) => transaksi('readwrite', s => {
  const k = s.getAllKeys();
  k.onsuccess = () => { for (const x of k.result) if (typeof x !== 'string' || !sisa.has(x)) s.delete(x); };
  return () => undefined;
});

export async function kecilkanFoto(f: File): Promise<string> {
  if (!f.type.startsWith('image/')) throw new Error(`${f.name}: bukan berkas gambar.`);
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, gagal) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => gagal(new Error(`${f.name}: foto tidak bisa dibaca.`));
      i.src = url;
    });
    const k = Math.min(1, SISI / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    if (!g) throw new Error('Browser tidak bisa memproses foto.');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', MUTU);
  } finally { URL.revokeObjectURL(url); }
}
