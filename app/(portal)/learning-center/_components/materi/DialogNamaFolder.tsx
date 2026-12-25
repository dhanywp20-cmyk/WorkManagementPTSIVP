'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ModalPortal } from '@/components';
import { IkonTeks } from '@/components/ui/Ikon';

interface DialogNamaFolderProps {
  setRenameFolder: Dispatch<SetStateAction<{ oldName: string; newName: string; } | null>>;
  renameFolder: { oldName: string; newName: string; };
  handleRenameFolder: () => Promise<void>;
  renameFolderSaving: boolean;
}

export function DialogNamaFolder({ setRenameFolder, renameFolder, handleRenameFolder, renameFolderSaving }: DialogNamaFolderProps) {
  return (
    <ModalPortal>
      <div role="dialog" aria-modal="true" className="fixed inset-0 z-1000 flex items-center justify-center p-4"
        style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)' }}>
        <div className="bg-white rounded-kartu shadow-modal w-full max-w-sm border border-slate-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><IkonTeks nama="✏" />Ubah Nama Folder</h3>
            <button aria-label="Tutup" onClick={() => setRenameFolder(null)}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-all text-xl font-light">×</button>
          </div>
          <div className="p-6">
            <p className="text-xs text-slate-500 mb-4">Semua materi dalam folder ini akan diperbarui secara otomatis.</p>
            <label htmlFor="belajar-nama-folder-baru" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Nama Folder Baru</label>
            <input id="belajar-nama-folder-baru"
              value={renameFolder.newName}
              onChange={e => setRenameFolder(p => p && ({ ...p, newName: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') handleRenameFolder(); if (e.key === 'Escape') setRenameFolder(null); }}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-blue-400 focus:ring-2 focus:ring-blue-100 mb-1"
              autoFocus
              placeholder="Nama folder baru..."
            />
            <p className="text-xs text-slate-500 mb-4">Sebelumnya: <strong className="text-slate-600">{renameFolder.oldName}</strong></p>
            <div className="flex gap-3">
              <button onClick={handleRenameFolder} disabled={renameFolderSaving}
                className="tombol-utama flex-1 py-2.5  text-sm font-bold rounded-kontrol disabled:opacity-60 transition-all hover:opacity-90">
                {renameFolderSaving ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Menyimpan...
                  </span>
                ) : '💾 Simpan'}
              </button>
              <button onClick={() => setRenameFolder(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-200 transition-all">
                Batal
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
