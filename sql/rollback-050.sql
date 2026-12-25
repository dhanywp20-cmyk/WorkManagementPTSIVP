-- Pembatalan migrasi 050: menghapus Kelas Eksternal beserta peserta dan hasilnya.

DROP TABLE IF EXISTS public.lc_eks_hasil;
DROP TABLE IF EXISTS public.lc_eks_peserta;
DROP TABLE IF EXISTS public.lc_eks_kelas;
