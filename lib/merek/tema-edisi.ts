export const TEMA_EDISI = 'utama' as 'utama' | 'studio';

export const STUDIO = TEMA_EDISI === 'studio' || process.env.NEXT_PUBLIC_PRATINJAU_STUDIO === '1';
