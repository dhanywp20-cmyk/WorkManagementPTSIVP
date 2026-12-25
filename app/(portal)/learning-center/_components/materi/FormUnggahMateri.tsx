'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ModalPortal } from '@/components';
import { IkonTeks } from '@/components/ui/Ikon';

interface FormUnggahMateriProps {
  setShowForm: Dispatch<SetStateAction<boolean>>;
  form: { materi_name: string; file_url: string; folder_path: string; content_text: string; };
  setForm: Dispatch<SetStateAction<{ materi_name: string; file_url: string; folder_path: string; content_text: string; }>>;
  existingPaths: string[];
  handleSave: () => Promise<void>;
  uploading: boolean;
}

export function FormUnggahMateri({ setShowForm, form, setForm, existingPaths, handleSave, uploading }: FormUnggahMateriProps) {
  return (
    <ModalPortal>
      <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)' }}>
        <div className="bg-white rounded-kartu shadow-modal w-full max-w-lg border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><IkonTeks nama="✏" />Tambah Materi Baru</h3>
            <button aria-label="Tutup" onClick={() => setShowForm(false)}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-all text-xl font-light">×</button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="belajar-nama-materi" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Nama Materi *</label>
              <input id="belajar-nama-materi" value={form.materi_name} onChange={e => setForm(p => ({ ...p, materi_name: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                placeholder="contoh: Pengenalan Produk Microvision" autoFocus />
            </div>
            <div>
              <label htmlFor="belajar-folder-path" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                Folder Path <span className="ml-1 text-[11px] font-normal text-slate-500 normal-case tracking-normal">(opsional)</span>
              </label>
              <input id="belajar-folder-path"
                value={form.folder_path}
                onChange={e => setForm(p => ({ ...p, folder_path: e.target.value }))}
                list="folder-path-suggestions"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                placeholder="contoh: Produk/Microvision" />
              <datalist id="folder-path-suggestions">
                {existingPaths.map(p => <option key={p} value={p} />)}
              </datalist>
              {form.folder_path && (
                <p className="text-xs text-slate-500 mt-1">Akan disimpan di: <strong className="text-slate-600">{form.folder_path}</strong></p>
              )}
            </div>
            <div>
              <label htmlFor="belajar-link-onedrive" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                Link OneDrive <span className="ml-1 text-[11px] font-normal text-slate-500 normal-case tracking-normal">(opsional)</span>
              </label>
              <input id="belajar-link-onedrive" value={form.file_url} onChange={e => setForm(p => ({ ...p, file_url: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                placeholder="https://1drv.ms/b/s!..." />
            </div>
            <div>
              <label htmlFor="belajar-konten-teks-ai" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                Konten Teks untuk AI <span className="ml-1 text-[11px] font-normal text-slate-500 normal-case tracking-normal">(opsional)</span>
              </label>
              <textarea id="belajar-konten-teks-ai" value={form.content_text} onChange={e => setForm(p => ({ ...p, content_text: e.target.value }))}
                rows={3} placeholder="Paste ringkasan atau poin-poin materi..."
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none" />
              <p className="text-xs text-slate-500 mt-1">{form.content_text.length} karakter</p>
            </div>
          </div>
          <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
            <button onClick={() => setShowForm(false)}
              className="flex-1 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl border border-slate-200 transition-all">
              Batal
            </button>
            <button onClick={handleSave} disabled={uploading}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-60">
              {uploading ? '💾 Menyimpan...' : '💾 Simpan Materi'}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
