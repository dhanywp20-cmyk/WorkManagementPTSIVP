'use client';
import { DaftarKanvas } from '../tambah/DaftarKanvas';
import type { AlatDesain } from './daftar-alat';

export function KontrolKanvas({ a }: { a: AlatDesain }) {
  return <DaftarKanvas a={a} />;
}
