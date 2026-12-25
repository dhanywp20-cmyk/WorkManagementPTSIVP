'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ringkasSvgLama } from '@/lib/tools/desain-ruang';
import { PemuatTeks } from '@/components/ui/LoadingScreen';
import { type TautanScreen, svgTautanScreen } from './screen-connection-request';

const BuatUlangKoneksi = dynamic(() => import('../../../tools-team/_components/led/BuatUlangKoneksi'), { ssr: false });

const BATAS_MS = 15000;
const GAGAL_COCOK = 'Hasil hitung ulang tidak sama dengan gambar lama (kemungkinan referensi hardware berbeda), jadi gambar tidak diubah otomatis.';

type Sumber = { data: unknown; sidik: string; diubah: string };

export function PerbaruiFormatScreen({ requestId, t, onSelesai }: { requestId: string; t: TautanScreen; onSelesai: () => Promise<void> }) {
  const [sumber, setSumber] = useState<Sumber | null>(null);
  const [galat, setGalat] = useState('');
  const [simpan, setSimpan] = useState(false);
  const terkirim = useRef(false);

  useEffect(() => {
    let hidup = true;
    const gagal = (s: string) => { if (hidup) setGalat(s); };
    (async () => {
      try {
        const [lama, r] = await Promise.all([
          svgTautanScreen(requestId, t),
          fetch(`/api/tools-team/led?id=${encodeURIComponent(t.led_id ?? '')}`, { credentials: 'include', cache: 'no-store' }),
        ]);
        const j = await r.json().catch(() => null);
        if (!r.ok || !j?.ok) { gagal(j?.alasan ?? 'Hitungan sumber tidak bisa dibuka.'); return; }
        const sidik = ringkasSvgLama(lama ?? '');
        if (!sidik) { gagal('Ringkasan gambar lama tidak terbaca, jadi gambar tidak diubah otomatis.'); return; }
        if (hidup) setSumber({ data: j.file.data, sidik, diubah: j.file.updated_at });
      } catch { gagal('Tidak terhubung ke server.'); }
    })();
    const w = setTimeout(() => { if (!terkirim.current) gagal(GAGAL_COCOK); }, BATAS_MS);
    return () => { hidup = false; clearTimeout(w); };
  }, [requestId, t]);

  const kirim = async (svg: string) => {
    if (!sumber) return;
    terkirim.current = true;
    setSimpan(true);
    try {
      const r = await fetch(`/api/form-require-project/${encodeURIComponent(requestId)}/screen-connection`, {
        method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tautan_id: t.id, format_baru: { svg, sumber_updated_at: sumber.diubah } }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) { setGalat(j?.alasan ?? 'Gagal menyimpan gambar format baru.'); return; }
      await onSelesai();
    } catch { setGalat('Tidak terhubung ke server.'); }
  };

  if (galat) {
    return (
      <p className="mt-1 text-[11px] leading-snug text-amber-800">
        Gambar masih format lama. {galat} Minta pembuat hitungan membuka di AV Solution Tools lalu menekan Simpan, kemudian tekan Perbarui di sini.
      </p>
    );
  }
  return (
    <div className="mt-1">
      <PemuatTeks label={simpan ? 'Menyimpan gambar format baru…' : 'Mengubah gambar ke format baru (sama dengan Export AV Design)…'} />
      {sumber && !simpan && <BuatUlangKoneksi data={sumber.data} sidik={sumber.sidik} onHasil={svg => { void kirim(svg); }} />}
    </div>
  );
}
