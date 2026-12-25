'use client';

import { useState, useCallback, useEffect } from 'react';
import { useSegarkanSaatKembali } from '@/lib/tampilan/useSegarkanSaatKembali';
import { type TautanDesain3D, type IzinRuang, muatTautanDesain3D } from '../alat/desain-3d-request';
import { type DataSld, muatTautanSld } from '../alat/sld-request';
import { type DataScreen, muatTautanScreen } from '../alat/screen-connection-request';
import { ProjectRequest } from '../shared';

export interface TautanAlatParams {
  selectedRequest: ProjectRequest | null;
}

export function useTautanAlat({ selectedRequest }: TautanAlatParams) {
  const [desain3d, setDesain3d] = useState<{ tautan: TautanDesain3D[]; izin: IzinRuang[]; galat?: string } | null>(null);
  const desain3dTools = desain3d?.tautan ?? [];
  const [mintaPilih3D, setMintaPilih3D] = useState(0);
  const idRequestTerpilih = selectedRequest?.id;
  const muatDesain3D = useCallback(async (id: string) => {
    const h = await muatTautanDesain3D(id);
    setDesain3d(prev => ('galat' in h ? { tautan: prev?.tautan ?? [], izin: prev?.izin ?? [], galat: h.galat } : h));
  }, []);
  const [sld, setSld] = useState<DataSld | null>(null);
  const sldTools = sld?.tautan ?? [];
  const [mintaPilihSld, setMintaPilihSld] = useState(0);
  const muatSld = useCallback(async (id: string) => {
    const h = await muatTautanSld(id);
    setSld(prev => ('tautan' in h ? h : { tautan: prev?.tautan ?? [], izin: prev?.izin ?? [], galat: h.galat }));
  }, []);
  const [screen, setScreen] = useState<DataScreen | null>(null);
  const screenTools = screen?.tautan ?? [];
  const [mintaPilihScreen, setMintaPilihScreen] = useState(0);
  const muatScreen = useCallback(async (id: string) => {
    const h = await muatTautanScreen(id);
    setScreen(prev => ('tautan' in h ? h : { tautan: prev?.tautan ?? [], izin: prev?.izin ?? [], galat: h.galat }));
  }, []);
  useEffect(() => {
    setDesain3d(null); setSld(null); setScreen(null);
    if (idRequestTerpilih) { void muatDesain3D(idRequestTerpilih); void muatSld(idRequestTerpilih); void muatScreen(idRequestTerpilih); }
  }, [idRequestTerpilih, muatDesain3D, muatSld, muatScreen]);
  useSegarkanSaatKembali(() => { if (idRequestTerpilih) void muatScreen(idRequestTerpilih); }, 2000);

  return {
    desain3d, desain3dTools, mintaPilih3D, setMintaPilih3D, muatDesain3D, sld, sldTools, mintaPilihSld,
    setMintaPilihSld, muatSld, screen, screenTools, mintaPilihScreen, setMintaPilihScreen, muatScreen,
  };
}
