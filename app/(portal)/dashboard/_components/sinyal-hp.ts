'use client';
import { useSyncExternalStore } from 'react';

export const BUKA_CARI = 'pts:buka-cari';
export const BUKA_NOTIF = 'pts:buka-notifikasi';

export const bukaCari = () => window.dispatchEvent(new Event(BUKA_CARI));
export const bukaNotif = () => window.dispatchEvent(new Event(BUKA_NOTIF));

let jumlahNotif = 0;
const pendengar = new Set<() => void>();

export function setJumlahNotif(n: number) {
  if (n === jumlahNotif) return;
  jumlahNotif = n;
  pendengar.forEach(f => f());
}

const langgan = (f: () => void) => { pendengar.add(f); return () => { pendengar.delete(f); }; };

export function useJumlahNotif(): number {
  return useSyncExternalStore(langgan, () => jumlahNotif, () => 0);
}
