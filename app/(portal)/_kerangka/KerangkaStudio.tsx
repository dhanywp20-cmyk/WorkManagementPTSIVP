'use client';
import { LogoMerek } from '@/components/shared';
import { useMerek } from '@/lib/merek/inti';

export function MerekSidebarStudio({ ringkas }: { ringkas: boolean }) {
  const merek = useMerek();
  return (
    <div className={`studio-merek ${ringkas ? 'studio-merek-ringkas' : ''}`}>
      <LogoMerek ukuran="sm" />
      {!ringkas && (
        <div className="min-w-0">
          <b>{merek.namaPlatform}</b>
          {merek.namaPortal && <span>{merek.namaPortal}</span>}
        </div>
      )}
    </div>
  );
}

export function JejakStudio({ portal, judul }: { portal: string; judul: string }) {
  if (!judul) return null;
  return (
    <nav aria-label="Lokasi halaman" className="studio-jejak">
      {portal && <><span>{portal}</span><i aria-hidden="true">/</i></>}
      <b aria-current="page">{judul}</b>
    </nav>
  );
}
