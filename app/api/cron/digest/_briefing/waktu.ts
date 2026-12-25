export function tanggalISO(offsetHari: number): string {
  return new Date(Date.now() + 7 * 3600_000 + offsetHari * 86_400_000).toISOString().slice(0, 10);
}

export const hariDari = (iso: string) => new Date(iso + 'T00:00:00Z').getUTCDay();

export const akhirPekan = (iso: string) => hariDari(iso) === 0 || hariDari(iso) === 6;

export function labelTanggal(iso: string): string {
  const hariIni = tanggalISO(0);
  const besok   = tanggalISO(1);
  if (iso === hariIni) return 'HARI INI';
  if (iso === besok)   return 'besok';
  if (iso < hariIni) {
    const lewat = Math.round(
      (new Date(hariIni).getTime() - new Date(iso).getTime()) / 86400000,
    );
    return `TERLAMBAT ${lewat} hari`;
  }
  return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}
