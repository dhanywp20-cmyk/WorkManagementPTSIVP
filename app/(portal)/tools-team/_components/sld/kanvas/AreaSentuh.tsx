'use client';

import { jalurBulat } from '@/lib/sld/gambar/lembar-1';
import { labelZona, tebalZona } from '@/lib/sld/zona';
import { kotakTeks } from '@/lib/sld/gambar/teks-bebas';
import type { Perangkat, TeksBebas, GeoKabel, DokSLD } from '@/lib/sld/tipe';
import { SentuhGarisBebas } from './LapisGarisBebas';
import type { Alat } from '../useKeadaanSLD';
import type { KeadaanSLD } from '../useKeadaanSLD';

interface AreaSentuhProps {
  geo: GeoKabel[];
  efektif: Alat;
  a: KeadaanSLD;
  pakaiFormat: (id: string) => void;
  bisaEdit: boolean;
  dok: DokSLD;
  kurObj: 'pointer' | 'copy' | 'move';
  mulaiObjek: (e: React.PointerEvent, id: string) => void;
  area: (p: Perangkat) => { x: number; y: number; w: number; h: number; };
  putarTeks: (t: TeksBebas) => string | undefined;
}

export function AreaSentuh({ geo, efektif, a, pakaiFormat, bisaEdit, dok, kurObj, mulaiObjek, area, putarTeks }: AreaSentuhProps) {
  return (
    <>
      {geo.map(g => (
        <g key={g.id} style={{ cursor: efektif === 'format' ? 'copy' : 'pointer' }} onPointerDown={e => {
          e.stopPropagation();
          if (efektif === 'hapus') a.hapus({ jenis: 'k', id: g.id });
          else if (efektif === 'format') pakaiFormat(g.id);
          else if (bisaEdit) a.setPilih({ jenis: 'k', id: g.id });
        }}>
          {g.garis.map((gr, i) => <path key={i} d={jalurBulat(gr.titik)} fill="none" stroke="transparent" strokeWidth={3} />)}
          <rect x={g.label.x - g.lebarLabel / 2} y={g.label.y - 1.6} width={g.lebarLabel} height={3.2} fill="transparent" />
        </g>
      ))}
      {(dok.zona ?? []).map(z => {
        const l = labelZona(z);
        return (
          <g key={z.id} style={{ cursor: kurObj, touchAction: 'none' }} onPointerDown={e => mulaiObjek(e, z.id)}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} fill="none" stroke="transparent" strokeWidth={Math.max(2.4, tebalZona(z) + 1.6)} pointerEvents="stroke" />
            {l.w > 0 && <rect x={l.x} y={l.y} width={l.w} height={l.h} fill="transparent" />}
          </g>
        );
      })}
      {dok.perangkat.map(p => {
        const b = area(p);
        return <rect key={p.id} x={b.x} y={b.y} width={b.w} height={b.h} fill="transparent" style={{ cursor: kurObj, touchAction: 'none' }} onPointerDown={e => mulaiObjek(e, p.id)} />;
      })}
      {dok.teks.map(t => {
        const k = kotakTeks(t);
        return <rect key={t.id} x={k.x} y={k.y} width={k.w} height={k.h} fill="transparent" transform={putarTeks(t)} style={{ cursor: kurObj, touchAction: 'none' }}
          onPointerDown={e => mulaiObjek(e, t.id)} />;
      })}
      <SentuhGarisBebas daftar={dok.garisBebas ?? []} kursor={kurObj} onTekan={mulaiObjek} />
    </>
  );
}
