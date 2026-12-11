type BarisJadwal = { id: string; batch_id?: string | null; due_date?: string | null };

export const kunciJadwal = (r: BarisJadwal) => r.batch_id ? `b:${r.batch_id}` : `r:${r.id}`;

export const jumlahJadwal = (daftar: BarisJadwal[]) => new Set(daftar.map(kunciJadwal)).size;

export function satuPerJadwal<T extends BarisJadwal>(daftar: T[]): (T & { tanggal_akhir: string | null; jumlah_hari: number })[] {
  const grup = new Map<string, T[]>();
  for (const r of daftar) {
    const k = kunciJadwal(r);
    const isi = grup.get(k);
    if (isi) isi.push(r); else grup.set(k, [r]);
  }
  return Array.from(grup.values(), isi => {
    const urut = [...isi].sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));
    return {
      ...urut[0],
      tanggal_akhir: urut[urut.length - 1].due_date ?? null,
      jumlah_hari: new Set(urut.map(x => x.due_date).filter(Boolean)).size,
    };
  });
}
