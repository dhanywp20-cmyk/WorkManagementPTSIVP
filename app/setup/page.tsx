import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { FormSetup } from './FormSetup';

export const metadata: Metadata = { title: 'Pemasangan Platform', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function HalamanSetup() {
  if (!WAJIB_LISENSI) notFound();
  return (
    <main className="min-h-dvh grid place-items-center bg-slate-100 px-4 py-10">
      <FormSetup />
    </main>
  );
}
