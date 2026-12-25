'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { FolderNode, Material, supabase, Question, DialogState } from '../shared';

export interface FolderSoalParams {
  folderTree: FolderNode;
  questions: Question[];
  setDialog: Dispatch<SetStateAction<DialogState>>;
  load: () => Promise<void>;
  materials: Material[];
  selectedFolder: string | null;
  setSelectedFolder: Dispatch<SetStateAction<string | null>>;
  selectedSubFolder: string | null;
  setSelectedSubFolder: Dispatch<SetStateAction<string | null>>;
}

export function useFolderSoal({
  folderTree, questions, setDialog, load, materials, selectedFolder, setSelectedFolder, selectedSubFolder,
  setSelectedSubFolder,
}: FolderSoalParams) {
  const [renameFolder, setRenameFolder] = useState<{ oldName: string; newName: string } | null>(null);
  const [renameSaving, setRenameSaving] = useState(false);

  const handleDeleteFolder = (fKey: string) => {
    const fNode = folderTree.children[fKey];
    if (!fNode) return;
    const collectMats = (n: FolderNode): Material[] => [...n.materials, ...Object.values(n.children).flatMap(c => collectMats(c))];
    const matIds = collectMats(fNode).map(m => m.id);
    const qCount = questions.filter(q => matIds.includes(q.material_id)).length;
    setDialog({
      type: 'confirm',
      title: 'Hapus Soal Folder',
      message: `Semua ${qCount} soal dalam folder "${fKey}" akan dihapus permanen. Lanjutkan?`,
      confirmLabel: 'Hapus Semua',
      onConfirm: async () => {
        if (matIds.length > 0) {
          const qIds = questions.filter(q => matIds.includes(q.material_id)).map(q => q.id);
          if (qIds.length > 0) await supabase.from('lc_answers').delete().in('question_id', qIds);
          const { error } = await supabase.from('lc_questions').delete().in('material_id', matIds);
          if (error) { setDialog({ type: 'error', title: 'Gagal Hapus', message: 'Error: ' + error.message }); return; }
        }
        load();
      },
    });
  };

  const handleRenameFolder = async () => {
    if (!renameFolder || !renameFolder.newName.trim()) return;
    const { oldName, newName } = renameFolder;
    if (oldName === newName.trim()) { setRenameFolder(null); return; }
    setRenameSaving(true);
    const affected = materials.filter(m => m.folder_path === oldName || m.folder_path?.startsWith(oldName + '/'));
    await Promise.all(affected.map(m =>
      supabase.from('lc_materials').update({ folder_path: m.folder_path!.replace(oldName, newName.trim()) }).eq('id', m.id)
    ));
    setRenameSaving(false);
    setRenameFolder(null);
    if (selectedFolder === oldName) setSelectedFolder(newName.trim());
    if (selectedSubFolder === oldName) setSelectedSubFolder(newName.trim());
    load();
  };

  return { renameFolder, setRenameFolder, renameSaving, handleDeleteFolder, handleRenameFolder };
}
