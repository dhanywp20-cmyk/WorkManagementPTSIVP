
import { KOLOM_LOGIN, LOGIN_BAWAAN, type MerekLogin } from './kolom-login';
import { MEREK_STUDIO } from './studio';
import { STUDIO } from './tema-edisi';

export interface Merek extends MerekLogin {
  namaPlatform: string;
  namaPlatformSingkat: string;
  namaPortal: string;
  namaPerusahaan: string;
  kredit: string;
  kontakDukungan: string;
  penyetujuDokumen: string;
  logoUrl: string;
  warnaUtama: string;
  warnaUtama2: string;
  warnaAksen: string;
  warnaTema: string;
  sidebarCiut: string;
  gambarLatarDasbor: string;
  latarDasbor: string;

  gayaBawaan: string;
  warnaKartuGlass: string;
  warnaMatte: string;
  warnaBingkaiMatte: string;
  latarMatte: string;
  gambarLatarMatte: string;
}

export const MEREK_BAWAAN: Merek = {
  namaPlatform: 'Work Management Platform',
  namaPlatformSingkat: 'WM Platform',
  namaPortal: 'PTS Portal',
  namaPerusahaan: 'IndoVisual Professional Tools',
  kredit: 'Created by DWP',
  kontakDukungan: '',
  penyetujuDokumen: 'DWP',
  logoUrl: '/logo-mark.png',
  warnaUtama: '#e11d48',
  warnaUtama2: '#be123c',
  warnaAksen: '#c8861d',
  warnaTema: '#2563eb',
  sidebarCiut: 'ya',
  gambarLatarDasbor: '/IVP_Background.png',
  latarDasbor: 'netral',

  gayaBawaan: 'glass',
  warnaKartuGlass: '#dc2626',
  warnaMatte: '#2563eb',
  warnaBingkaiMatte: '#0b1f4a',
  latarMatte: 'gradasi',
  gambarLatarMatte: '',

  ...LOGIN_BAWAAN,
  ...(STUDIO ? MEREK_STUDIO : {}),
};

export const FIELD_LOGIN = KOLOM_LOGIN.map(k => k.kunci);

export const KUNCI_MEREK = 'merek';
export const KUNCI_DIVISI = 'sales_divisions';
