'use client';

import type { Dispatch, SetStateAction } from 'react';
import { RotateCcw, Trash2, FileSpreadsheet, FileDown } from 'lucide-react';
import type { DokChecklist } from '@/lib/checklist/barang';
import { kelasTombol } from './Isian';
import { unduhExcelHasil } from '../cekbarang/berkas';
import type { PetaFotoCek } from '../cekbarang/foto-cek';

interface BilahAksiChecklistProps {
  dicek: number;
  r: { total: number; ok: number; tidak: number; belum: number; kurang: number; };
  d: DokChecklist;
  kosongkanCek: () => void;
  mulaiBaru: () => void;
  sibuk: '' | 'baca' | 'pdf' | 'template' | 'excel';
  setSibuk: Dispatch<SetStateAction<'' | 'baca' | 'pdf' | 'template' | 'excel'>>;
  foto: {
    foto: PetaFotoCek;
    tambah: (id: string, berkas: File[]) => Promise<void>;
    hapus: (id: string, i: number) => void;
    kosongkan: () => void;
  };
  setPesan: Dispatch<SetStateAction<{ t: string; galat?: boolean; } | null>>;
  unduhPdf: () => Promise<void>;
}

export function BilahAksiChecklist({ dicek, r, d, kosongkanCek, mulaiBaru, sibuk, setSibuk, foto, setPesan, unduhPdf }: BilahAksiChecklistProps) {
  return (
    <div className="sticky bottom-3 z-10">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm px-3 py-2.5 shadow-lg">
        <p className="text-[13px] text-slate-700 tabular-nums mr-auto">
          <b>{dicek}</b> / {r.total} dicek{r.tidak ? <span className="text-rose-700"> · {r.tidak} tidak sesuai</span> : null}
          {r.kurang ? <span className="text-amber-700"> · {r.kurang} qty kurang</span> : null}
        </p>
        {d.items.length > 0 && (
          <button type="button" onClick={kosongkanCek} className={kelasTombol} title="Kosongkan hasil cek, daftar tetap"><RotateCcw size={15} /> <span className="hidden sm:inline">Ulang cek</span></button>
        )}
        <button type="button" onClick={mulaiBaru} className={kelasTombol}><Trash2 size={15} /> <span className="hidden sm:inline">Mulai baru</span></button>
        <button type="button" disabled={!!sibuk || !d.items.length} className={kelasTombol} title="Unduh hasil cek (qty diterima, SN, status) sebagai Excel"
          onClick={async () => { setSibuk('excel'); try { await unduhExcelHasil(d, foto.foto); } catch { setPesan({ t: 'Excel gagal dibuat - periksa koneksi.', galat: true }); } finally { setSibuk(''); } }}>
          <FileSpreadsheet size={15} /> <span className="hidden sm:inline">{sibuk === 'excel' ? 'Membuat…' : 'Excel'}</span>
        </button>
        <button type="button" onClick={() => void unduhPdf()} disabled={!!sibuk || !d.items.length}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-bold text-white disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, var(--merek-utama, #1d4ed8), var(--merek-utama-2, #1e40af))' }}>
          <FileDown size={15} /> {sibuk === 'pdf' ? 'Membuat PDF…' : 'Unduh PDF'}
        </button>
      </div>
    </div>
  );
}
