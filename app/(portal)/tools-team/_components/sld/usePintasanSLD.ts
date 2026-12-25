import { type Alat } from './useKeadaanSLD';
import { useEffect, type RefObject, type SetStateAction, type Dispatch } from 'react';
import { semuaIdObjek, terkunci } from '@/lib/sld/kelompok';
import { posisiAwal } from '@/lib/sld/pilih';
import { sudutSah } from '@/lib/sld/gambar/geometri';
import type { ConfirmState } from '@/components/dialog/ConfirmDialog';
import { gambarDariClipboard, kompresGambar } from './kanvas/gambar';
import type { KeadaanSLD } from './useKeadaanSLD';

export const PENANDA_KLIP = '[SLD-AV]';

export type Sheet = 1 | 2 | 3;

export const PINTAS_ALAT: Record<string, Alat> = { g: 'garis', l: 'panah', t: 'teks', a: 'area', p: 'format', e: 'hapus' };

export interface PintasanSLDParams {
  aRef: RefObject<KeadaanSLD>;
  setSheet: Dispatch<SetStateAction<Sheet>>;
  setKonfirmasi: Dispatch<SetStateAction<ConfirmState | null>>;
  setPesan: Dispatch<SetStateAction<{ t: string; galat?: boolean; } | null>>;
  setCariBuka: Dispatch<SetStateAction<boolean>>;
}

export function usePintasanSLD({ aRef, setSheet, setKonfirmasi, setPesan, setCariBuka }: PintasanSLDParams) {
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
      const x = aRef.current, p = x.pilih, ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (!ctrl && !e.altKey && !e.shiftKey && PINTAS_ALAT[k]) { e.preventDefault(); setSheet(1); x.setAlat(x.alat === PINTAS_ALAT[k] ? 'pilih' : PINTAS_ALAT[k]); return; }
      if (x.alat !== 'pilih') return;
      if (ctrl && e.shiftKey && (k === 'f' || k === 'b')) { e.preventDefault(); x.urutkanTerpilih(k === 'f' ? 'depan' : 'belakang'); return; }
      if (ctrl && k === 'c') return;
      if (ctrl && k === 'a') { e.preventDefault(); x.pilihBanyak(semuaIdObjek(x.dok)); return; }
      if (ctrl && k === 'd') { e.preventDefault(); x.gandakan(); return; }
      if (ctrl && k === 'g') { e.preventDefault(); x.kelompokkanTerpilih(!e.shiftKey); return; }
      if (ctrl && e.shiftKey && k === 'l') { e.preventDefault(); x.kunciTerpilih(!x.terpilih.every(id => terkunci(x.dok, id))); return; }
      if (x.terpilih.length > 1) {
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); x.hapusTerpilih(); return; }
        if (e.key === 'Escape') { x.pilihBanyak([]); return; }
        const g: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (g[e.key]) { e.preventDefault(); const s = e.shiftKey ? 5 : 0.5; x.geserGrup(posisiAwal(x.dok, x.terpilih), g[e.key][0] * s, g[e.key][1] * s); }
        return;
      }
      if (!p) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); x.hapus(p); return; }
      if (e.key === 'Escape') { x.setPilih(null); return; }
      if ((e.key === 'r' || e.key === 'R') && p.jenis !== 'k' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const t = p.jenis === 't' ? x.dok.teks.find(q => q.id === p.id) : undefined;
        if (t) x.ubahTeks(t.id, { putar: sudutSah((t.putar ?? 0) + (e.shiftKey ? -90 : 90)) || undefined });
        else x.putarPerangkat(p.id, e.shiftKey ? -90 : 90);
        return;
      }
      if ((e.key === 'h' || e.key === 'H' || e.key === 'v' || e.key === 'V') && p.jenis === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        x.balikPerangkat(p.id, e.key.toLowerCase() === 'h' ? 'h' : 'v');
        return;
      }
      const arah: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const d = arah[e.key];
      if (!d || p.jenis === 'k') return;
      e.preventDefault();
      const s = e.shiftKey ? 5 : 0.5;
      const per = x.dok.perangkat.find(q => q.id === p.id), t = x.dok.teks.find(q => q.id === p.id);
      if (per?.kunci || t?.kunci) return;
      if (per) x.ubahPerangkat(per.id, { x: per.x + d[0] * s, y: per.y + d[1] * s });
      else if (t) x.ubahTeks(t.id, { x: t.x + d[0] * s, y: t.y + d[1] * s });
    };
    const diIsian = (e: Event) => { const el = e.target as HTMLElement | null; return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA'].includes(el.tagName)); };
    const salin = (e: ClipboardEvent) => {
      if (diIsian(e) || window.getSelection()?.toString() || !aRef.current.salin()) return;
      e.clipboardData?.setData('text/plain', `${PENANDA_KLIP} ${aRef.current.terpilih.length || 1} item`);
      e.preventDefault();
    };
    const tempel = (e: ClipboardEvent) => {
      if (diIsian(e)) return;
      const x = aRef.current, p = x.pilih;
      if ((e.clipboardData?.getData('text/plain') ?? '').startsWith(PENANDA_KLIP)) { if (x.tempel()) e.preventDefault(); return; }
      const f = gambarDariClipboard(e);
      if (!f || p?.jenis !== 'p') return;
      e.preventDefault();
      const per = x.dok.perangkat.find(q => q.id === p.id);
      setKonfirmasi({
        message: `Pakai gambar dari clipboard sebagai foto "${per?.nama || 'perangkat'}"?`,
        description: 'Gambar yang ditempel (Ctrl+V) menjadi foto perangkat ini dan hanya tersimpan di browser Anda. Bila maksudnya menempel item, pilih Batal lalu salin item dengan Ctrl+C terlebih dahulu.',
        confirmLabel: 'Pakai sebagai foto',
        onConfirm: () => kompresGambar(f).then(g => aRef.current.pasangFotoKe(p.id, g, 'Tempelan')).catch(err => setPesan({ t: err instanceof Error ? err.message : 'Foto gagal ditempel.', galat: true })),
      });
    };
    const cari = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f') { e.preventDefault(); setSheet(1); setCariBuka(true); }
    };
    window.addEventListener('keydown', cari);
    window.addEventListener('keydown', tekan);
    window.addEventListener('copy', salin);
    window.addEventListener('paste', tempel);
    return () => { window.removeEventListener('keydown', cari); window.removeEventListener('keydown', tekan); window.removeEventListener('copy', salin); window.removeEventListener('paste', tempel); };
  }, [aRef, setCariBuka, setKonfirmasi, setPesan, setSheet]);
}
