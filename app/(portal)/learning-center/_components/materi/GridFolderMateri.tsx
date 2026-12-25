'use client';

import type { Dispatch, SetStateAction } from 'react';
import { countMaterials, type FolderNode } from '../shared';
import { getFolderColor } from '../warna-folder';

interface GridFolderMateriProps {
  rootFolderKeys: string[];
  tree: FolderNode;
  selectedFolderKey: string | null;
  setSelectedFolderKey: Dispatch<SetStateAction<string | null>>;
  setRightExpandedPaths: Dispatch<SetStateAction<Set<string>>>;
  tulis: boolean;
  openForm: (folderPath?: string) => void;
  setRenameFolder: Dispatch<SetStateAction<{ oldName: string; newName: string; } | null>>;
  handleDeleteFolder: (folderName: string) => void;
}

export function GridFolderMateri({
  rootFolderKeys, tree, selectedFolderKey, setSelectedFolderKey, setRightExpandedPaths, tulis, openForm,
  setRenameFolder, handleDeleteFolder,
}: GridFolderMateriProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {rootFolderKeys.map(key => {
        const child = tree.children[key];
        const isSelected = selectedFolderKey === key;
        const totalInside = countMaterials(child);
        const col = getFolderColor(key);
        return (
          <div key={child.path} className="group relative">
            <button
              onClick={() => {
                setSelectedFolderKey(isSelected ? null : key);
                setRightExpandedPaths(new Set());
              }}
              className={`w-full text-left rounded-2xl border-2 p-4 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5
                ${isSelected ? 'shadow-lg -translate-y-0.5' : 'border-slate-200 bg-white'}`}
              style={isSelected ? { borderColor: col.icon, background: col.light } : {}}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 shadow-xs transition-all"
                style={{ background: isSelected ? col.gradient : col.light }}>
                <svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M2 7.5C2 6.67 2.67 6 3.5 6H9l2 2h9.5c.83 0 1.5.67 1.5 1.5v9c0 .83-.67 1.5-1.5 1.5h-17C2.67 20 2 19.33 2 18.5v-11z"
                    fill={isSelected ? '#FCD34D' : col.light === '#fef3c7' ? '#FBBF24' : col.icon + '88'}
                    stroke={isSelected ? '#D97706' : col.icon} strokeWidth="0.9" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-800 leading-snug mb-1.5 line-clamp-2 pr-6">{child.name}</p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500">{totalInside} materi</span>
                <div className="flex items-center gap-1">
                  {tulis && (
                    <button
                      onClick={e => { e.stopPropagation(); openForm(child.path); }}
                      className="w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs border transition-all opacity-0 group-hover:opacity-100"
                      style={{ background: col.light, border: `1px solid ${col.icon}44`, color: col.icon }}
                      title={`Tambah ke "${child.name}"`}>+</button>
                  )}
                  <svg aria-hidden="true" focusable="false" className={`w-3 h-3 transition-all ${isSelected ? 'rotate-90' : 'text-slate-400'}`}
                    style={isSelected ? { color: col.icon } : {}}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </button>
            {tulis && (
              <div className="absolute top-2.5 right-2.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button aria-label="Ubah nama folder"
                  onClick={e => { e.stopPropagation(); setRenameFolder({ oldName: key, newName: key }); }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-blue-100 bg-white/80 border border-slate-200 hover:border-blue-300"
                  title="Ubah nama folder">
                  <svg aria-hidden="true" focusable="false" width="11" height="11" fill="none" stroke="#3b82f6" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button aria-label="Hapus folder"
                  onClick={e => { e.stopPropagation(); handleDeleteFolder(key); }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-rose-100 bg-white/80 border border-slate-200 hover:border-rose-300"
                  title="Hapus folder">
                  <svg aria-hidden="true" focusable="false" width="11" height="11" fill="none" stroke="#be123c" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
