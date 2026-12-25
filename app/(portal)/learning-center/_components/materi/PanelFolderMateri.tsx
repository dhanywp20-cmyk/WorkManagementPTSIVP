'use client';

import type { Dispatch, SetStateAction } from 'react';
import { countMaterials, type FolderNode, type Material } from '../shared';
import { FolderTreeView } from './KartuMateri';

interface PanelFolderMateriProps {
  panelOpen: boolean;
  panelCol: { gradient: string; light: string; icon: string; } | null;
  selectedFolderNode: FolderNode | null;
  tulis: boolean;
  setRenameFolder: Dispatch<SetStateAction<{ oldName: string; newName: string; } | null>>;
  openForm: (folderPath?: string) => void;
  setSelectedFolderKey: Dispatch<SetStateAction<string | null>>;
  handleDelete: (id: string) => void;
  setEditMaterial: Dispatch<SetStateAction<Material | null>>;
  rightExpandedPaths: Set<string>;
  toggleRightPath: (path: string) => void;
}

export function PanelFolderMateri({
  panelOpen, panelCol, selectedFolderNode, tulis, setRenameFolder, openForm, setSelectedFolderKey, handleDelete,
  setEditMaterial, rightExpandedPaths, toggleRightPath,
}: PanelFolderMateriProps) {
  return (
    <div
      className="absolute top-0 right-0 bottom-0 flex flex-col w-full sm:w-[42%] bg-white/95 sm:bg-white/60"
      style={{
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderLeft: panelOpen && panelCol
          ? `2px solid ${panelCol.icon}40`
          : '1px solid rgba(0,0,0,0.07)',
        boxShadow: panelOpen ? '-4px 0 24px rgba(0,0,0,0.08)' : 'none',
        transform: panelOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1), border-color 0.2s ease, box-shadow 0.2s ease',
      }}>

      {panelOpen && panelCol && selectedFolderNode ? (
        <>
          <div className="flex items-center gap-3 px-5 py-4 shrink-0"
            style={{
              background: `linear-gradient(135deg, ${panelCol.light}cc, rgba(255,255,255,0.55))`,
              borderBottom: `1px solid ${panelCol.icon}22`,
            }}>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-md shrink-0"
              style={{ background: panelCol.gradient }}>
              <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M2 7.5C2 6.67 2.67 6 3.5 6H9l2 2h9.5c.83 0 1.5.67 1.5 1.5v9c0 .83-.67 1.5-1.5 1.5h-17C2.67 20 2 19.33 2 18.5v-11z"
                  fill="#FCD34D" stroke="#D97706" strokeWidth="0.8" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-slate-800 truncate">{selectedFolderNode.name}</p>
              <p className="text-xs font-medium" style={{ color: panelCol.icon }}>
                {countMaterials(selectedFolderNode)} materi
              </p>
            </div>
            {tulis && (
              <>
                <button aria-label="Ubah nama folder" onClick={() => setRenameFolder({ oldName: selectedFolderNode.name, newName: selectedFolderNode.name })}
                  className="w-8 h-8 rounded-xl flex items-center justify-center border-2 transition-all hover:scale-110"
                  style={{ background: panelCol.icon + '18', borderColor: panelCol.icon + '44' }}
                  title="Ubah nama folder">
                  <svg aria-hidden="true" focusable="false" width="14" height="14" fill="none" stroke={panelCol.icon} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button onClick={() => openForm(selectedFolderNode.path)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm border-2 transition-all hover:scale-110"
                  style={{ background: panelCol.icon + '18', borderColor: panelCol.icon + '44', color: panelCol.icon }}
                  title="Tambah materi ke folder ini">+</button>
              </>
            )}
            <button aria-label="Tutup" onClick={() => setSelectedFolderKey(null)}
              className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg border border-slate-200 transition-all shrink-0">✕</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4" style={{ background: 'transparent' }}>
            <FolderTreeView
              node={selectedFolderNode}
              depth={0}
              isAdmin={tulis}
              onDelete={tulis ? handleDelete : undefined}
              onEdit={tulis ? setEditMaterial : undefined}
              expandedPaths={rightExpandedPaths}
              togglePath={toggleRightPath}
              onAddToFolder={tulis ? openForm : undefined}
              gridCols={2}
              colorHex={panelCol.icon}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
