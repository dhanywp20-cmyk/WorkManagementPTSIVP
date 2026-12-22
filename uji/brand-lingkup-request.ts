import { brandPenginputInternal, bolehLihatLewatDivisi, type PetaBrand } from '../lib/request-desain/brand-lingkup';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}`); }
}

// Kasus nyata: divisi SGP 2 di-handle Rio (MVI) & Hendri (IVP).
const rio = { id: 'rio', sales_division: 'MVI' };
const hendri = { id: 'hendri', sales_division: 'IVP' };
const petaRio: PetaBrand[] = [{ ivp_id: 'rio', sales_division: 'SGP 2', brand_type: 'MVI' }];
const petaHendri: PetaBrand[] = [
  { ivp_id: 'hendri', sales_division: 'SGP 2', brand_type: 'IVP' },
  { ivp_id: 'hendri', sales_division: 'SGP', brand_type: 'IVP' },
];
const rioOrang = { id: 'rio', sales_division: 'MVI', is_internal_sales: true };
const sri = { id: 'sri', sales_division: 'SGP 2', is_internal_sales: false };

console.log('\n1. Brand pembuat Sales Internal');
cek('Rio atas nama SGP 2 → MVI', brandPenginputInternal(petaRio, 'SGP 2', 'MVI') === 'MVI');
cek('Hendri atas nama SGP 2 → IVP', brandPenginputInternal(petaHendri, 'SGP 2', 'IVP') === 'IVP');
cek('divisi tanpa mapping → brand divisi sendiri', brandPenginputInternal(petaRio, 'IDC', 'MVI') === 'MVI');
cek('pegang dua brand → BOTH', brandPenginputInternal([
  { sales_division: 'X', brand_type: 'MVI' }, { sales_division: 'X', brand_type: 'IVP' }], 'X', 'MVI') === 'BOTH');
cek('mapping lama tanpa brand → brand divisi sendiri', brandPenginputInternal([{ sales_division: 'X', brand_type: null }], 'X', 'IVP') === 'IVP');

console.log('\n2. Request baru (brand tercatat)');
const baruRio = { id: 'a', sales_division: 'SGP 2', brand: 'MVI', requester_id: 'rio', internal_sales_id: 'rio' };
cek('Hendri TIDAK lihat request MVI buatan Rio', !bolehLihatLewatDivisi(baruRio, hendri, petaHendri, rioOrang, petaRio));
cek('Rio lihat request-nya sendiri', bolehLihatLewatDivisi(baruRio, rio, petaRio));
cek('request BOTH terlihat keduanya',
  bolehLihatLewatDivisi({ ...baruRio, brand: 'BOTH', requester_id: 'sri', internal_sales_id: 'rio', internal_sales_id_2: 'hendri' }, hendri, petaHendri)
  && bolehLihatLewatDivisi({ ...baruRio, brand: 'BOTH', requester_id: 'sri' }, rio, petaRio));
cek('request IVP dari Sri tidak terlihat Rio', !bolehLihatLewatDivisi({ id: 'b', sales_division: 'SGP 2', brand: 'IVP', requester_id: 'sri', internal_sales_id: 'hendri' }, rio, petaRio, sri));
cek('request IVP terlihat handler IVP pengganti', bolehLihatLewatDivisi({ id: 'b', sales_division: 'SGP 2', brand: 'IVP', requester_id: 'sri', internal_sales_id: 'lama' }, hendri, petaHendri, sri));

console.log('\n3. Request lama tanpa brand');
const lamaRio = { id: 'c', sales_division: 'SGP 2', brand: null, requester_id: 'rio', internal_sales_id: null };
cek('buatan Rio (MVI) tidak terlihat Hendri', !bolehLihatLewatDivisi(lamaRio, hendri, petaHendri, rioOrang, petaRio));
cek('buatan Sales External tetap terlihat (perilaku lama)', bolehLihatLewatDivisi({ ...lamaRio, requester_id: 'sri' }, hendri, petaHendri, sri));
cek('divisi bukan handle → tidak terlihat', !bolehLihatLewatDivisi({ ...lamaRio, sales_division: 'HAVS', requester_id: 'sri' }, rio, petaRio, sri));
cek('handler mapping lama tanpa brand → lihat semua', bolehLihatLewatDivisi(baruRio, hendri, [{ ivp_id: 'hendri', sales_division: 'SGP 2', brand_type: null }]));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
