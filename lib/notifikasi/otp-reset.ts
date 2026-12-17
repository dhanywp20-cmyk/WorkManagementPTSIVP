import { KANAL, kanalUntuk, type PengaturanNotifikasi } from './pengaturan';

export const EVENT_OTP_RESET = 'system.password_reset';
export const EVENT_MINTA_RESET = 'system.password_help';

export function polaUsername(username: string): string | null {
  return /[%*\\]/.test(username) ? null : username.replace(/_/g, '\\_');
}

export type KanalOtp = 'whatsapp' | 'telegram';
export type PilihanReset = 'admin' | KanalOtp;
export const PILIHAN_RESET: PilihanReset[] = ['admin', 'whatsapp', 'telegram'];

export function kanalOtpReset(p: PengaturanNotifikasi): KanalOtp[] {
  return kanalUntuk(EVENT_OTP_RESET, p).filter((k): k is KanalOtp => k === 'whatsapp' || k === 'telegram');
}

export function sebutKanalOtp(kanal: KanalOtp[]): string {
  return KANAL.filter(k => (kanal as string[]).includes(k.key)).map(k => k.label).join(' / ');
}
