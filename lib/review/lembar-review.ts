import type { Lembar, Seksi } from '@/lib/dokumen/lembar-cetak';

export interface DataLembarReview {
  project_name: string; address?: string; sales_name?: string; sales_division?: string;
  assign_name?: string; reminder_category?: string; review_category: string; created_at?: string;
  product_demo?: string; grade_product_knowledge?: number; catatan_grade_product_knowledge?: string;
  product_bast?: string; grade_training_customer?: number; catatan_grade_training_customer?: string;
  grade_product_knowledge_bast?: number; catatan_grade_product_knowledge_bast?: string;
  guest_username?: string;
}

const LABEL_NILAI = ['', 'Kurang', 'Cukup', 'Baik', 'Sangat Baik', 'Istimewa'];

export function teksNilai(n?: number | null): string {
  if (!n) return 'Belum dinilai';
  const bulat = Math.max(1, Math.min(5, Math.round(n)));
  return `${'★'.repeat(bulat)}${'☆'.repeat(5 - bulat)}  ${n}/5 · ${LABEL_NILAI[bulat]}`;
}

const tgl = (iso?: string) => {
  if (!iso) return '-';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
};

export function lembarReview(r: DataLembarReview): Lembar {
  const bast = r.review_category !== 'Demo Product';
  const penilaian: string[][] = bast
    ? [
      ['Training ke customer', teksNilai(r.grade_training_customer), r.catatan_grade_training_customer || '-'],
      ['Product knowledge engineer', teksNilai(r.grade_product_knowledge_bast), r.catatan_grade_product_knowledge_bast || '-'],
    ]
    : [['Product knowledge engineer', teksNilai(r.grade_product_knowledge), r.catatan_grade_product_knowledge || '-']];
  const produk = (bast ? r.product_bast : r.product_demo) || '-';
  const seksi: Seksi[] = [
    {
      judul: 'Data Pekerjaan', jenis: 'info',
      kiri: [
        { label: 'Project', nilai: r.project_name || '-', sorot: true },
        { label: 'Lokasi', nilai: r.address || '-' },
        { label: bast ? 'Produk diserahterimakan' : 'Produk yang didemokan', nilai: produk },
      ],
      kanan: [
        { label: 'Jenis kegiatan', nilai: r.reminder_category || r.review_category },
        { label: 'Engineer PTS', nilai: r.assign_name || '-' },
        { label: 'Sales', nilai: [r.sales_name, r.sales_division].filter(Boolean).join(' · ') || '-' },
      ],
    },
    { judul: 'Penilaian', jenis: 'tabel', kepala: ['Aspek', 'Nilai', 'Catatan'], isi: penilaian },
  ];
  return {
    judul: bast ? 'Berita Acara Serah Terima (BAST)' : 'Lembar Review Demo Product',
    subjudul: r.project_name || '-',
    kepala: [['Tanggal', tgl(r.created_at)], ['Kategori', r.review_category], ['Diisi oleh', r.guest_username || '-']],
    seksi,
    catatan: bast
      ? 'Dengan ditandatanganinya berita acara ini, pekerjaan instalasi, konfigurasi dan training di atas dinyatakan telah diserahterimakan dalam keadaan baik dan berfungsi.'
      : 'Lembar ini merekam penilaian customer atas demo produk yang dilakukan tim PTS.',
    tandaTangan: bast
      ? [{ label: 'Diserahkan oleh (PTS)', nama: r.assign_name }, { label: 'Diterima oleh (Customer)' }, { label: 'Mengetahui (Sales)', nama: r.sales_name }]
      : [{ label: 'Engineer PTS', nama: r.assign_name }, { label: 'Customer' }],
    warna: bast ? ['#0ea5e9', '#0284c7'] : ['#7c3aed', '#5b21b6'],
  };
}
