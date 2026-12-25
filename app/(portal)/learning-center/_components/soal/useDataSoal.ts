'use client';

import { useState, useCallback, useEffect } from 'react';
import { Question, Material, supabase, buildFolderTree } from '../shared';

export interface DataSoalParams {
  selectedMat: string;
}

export function useDataSoal({ selectedMat }: DataSoalParams) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);

  const load = useCallback(async () => {
    const { data: mats } = await supabase.from('lc_materials').select('*').order('materi_name');
    setMaterials((mats ?? []) as Material[]);
    let q = supabase.from('lc_questions').select('*').order('created_at', { ascending: false });
    if (selectedMat) q = q.eq('material_id', selectedMat);
    const { data } = await q;
    setQuestions((data ?? []) as Question[]);
  }, [selectedMat]);
  useEffect(() => { load(); }, [load]);

  const folderTree = buildFolderTree(materials);
  const rootFolders = Object.keys(folderTree.children).sort();
  const rootMaterials = folderTree.materials;

  return { questions, materials, load, folderTree, rootFolders, rootMaterials };
}
