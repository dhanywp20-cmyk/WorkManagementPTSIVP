import { NextRequest, NextResponse } from 'next/server';
import { statusLisensi } from '@/lib/lisensi/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = await statusLisensi(req.nextUrl.host);
  return NextResponse.json({
    sah: s.sah, edisi: s.edisi, pemilik: s.pemilik, pelanggan: s.pelanggan, kedaluwarsa: s.kedaluwarsa,
    sisaHari: s.sisaHari, alasan: s.alasan, demo: s.demo, modul: s.modul,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
