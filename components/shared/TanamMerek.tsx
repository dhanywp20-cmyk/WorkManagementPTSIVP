'use client';
import { useEffect, useState } from 'react';
import { simpanPengaturanAwal, tanamPengaturanAwal, type BarisPengaturan } from '@/lib/merek/inti';

export function TanamMerek({ baris }: { baris: BarisPengaturan[] | null }) {
  useState(() => tanamPengaturanAwal(baris));
  useEffect(() => { if (baris) simpanPengaturanAwal(); }, [baris]);
  return null;
}
