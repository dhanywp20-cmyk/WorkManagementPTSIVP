export type Urgency = 'urgent' | 'pending' | 'upcoming';

export interface ActionItem {
  id: string;
  urgency: Urgency;
  icon: string;
  title: string;
  subtitle: string;
  menuKey: string;
  url?: string;
  isToday: boolean;
  date: string | null;
}

export interface HasilTugas { item: ActionItem[]; gagal: string[]; semuaGagal: boolean }

export async function kumpulkan(sumber: [string, Promise<ActionItem[]>][]): Promise<HasilTugas> {
  const hasil = await Promise.allSettled(sumber.map(s => s[1]));
  const gagal = sumber.filter((_, i) => hasil[i].status === 'rejected').map(s => s[0]);
  return { item: hasil.flatMap(h => (h.status === 'fulfilled' ? h.value : [])), gagal, semuaGagal: gagal.length === sumber.length };
}

type Jawaban<T> = { data: T | null; error: unknown };

export async function wajib<T>(kueri: PromiseLike<Jawaban<T>>): Promise<T | null> {
  const { data, error } = await kueri;
  if (error) throw error;
  return data;
}
