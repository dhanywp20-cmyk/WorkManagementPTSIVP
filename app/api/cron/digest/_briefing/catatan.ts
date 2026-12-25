export interface ItemBriefing { label: string; tanggal: string; terlambat: boolean; ringan?: boolean }

export class CatatanBriefing {
  readonly perOrang = new Map<string, ItemBriefing[]>();
  readonly blok = new Map<string, string[]>();

  catat(nama: string | null | undefined, item: ItemBriefing) {
    const n = (nama ?? '').trim();
    if (!n) return;
    this.perOrang.set(n, [...(this.perOrang.get(n) ?? []), item]);
  }

  tambahBlok(nama: string, teks: string) {
    this.blok.set(nama, [...(this.blok.get(nama) ?? []), teks]);
  }

  penerima(): Set<string> {
    return new Set([...this.perOrang.keys(), ...this.blok.keys()]);
  }
}
