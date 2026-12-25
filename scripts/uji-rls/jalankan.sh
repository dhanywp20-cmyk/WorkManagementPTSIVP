#!/usr/bin/env bash
# Menguji policy RLS pada PostgreSQL lokal sementara. Basis data produksi tidak disentuh.
# Syarat: PostgreSQL 16. Pakai: bash scripts/uji-rls/jalankan.sh

set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
UJI="$REPO/scripts/uji-rls"
BASIS=/var/tmp/uji-rls
export PGDATA="$BASIS/pgdata" PGHOST="$BASIS" PGUSER=postgres
export PATH="/usr/lib/postgresql/16/bin:$PATH"

echo "▶ menyiapkan cluster sementara di $BASIS"
if [ -d "$PGDATA" ]; then pg_ctl -D "$PGDATA" stop -s -m immediate 2>/dev/null || true; fi
rm -rf "$BASIS"; mkdir -p "$BASIS"

JALAN_SEBAGAI=""
if [ "$(id -u)" = "0" ]; then
  id pgtest >/dev/null 2>&1 || useradd -m pgtest
  chown -R pgtest "$BASIS"; JALAN_SEBAGAI="pgtest"
fi
lari() { if [ -n "$JALAN_SEBAGAI" ]; then su "$JALAN_SEBAGAI" -c "PATH=$PATH PGDATA=$PGDATA $1"; else eval "$1"; fi; }

lari "initdb -D $PGDATA -A trust -U postgres" >/dev/null
lari "pg_ctl -D $PGDATA -l $BASIS/log -o \"-c listen_addresses='' -k $BASIS\" start" >/dev/null
trap 'lari "pg_ctl -D $PGDATA stop -s -m immediate" >/dev/null 2>&1 || true' EXIT

psql -q -d postgres -c "CREATE DATABASE uji;"

echo "▶ memasang skema tiruan"
psql -v ON_ERROR_STOP=1 -q -d uji -f "$UJI/00-skema.sql"

echo "▶ memasang fungsi fondasi (diambil dari berkas sql/ yang asli)"
FOND="$BASIS/fondasi.sql"; : > "$FOND"
ambil() { awk "/^CREATE OR REPLACE FUNCTION $2\(/,/^$3/" "$REPO/sql/$1" >> "$FOND"; }
ambil keamanan/rls-project-progress.sql jwt_claim          '\$\$;'
ambil keamanan/rls-project-progress.sql is_progress_admin  '\$\$;'
ambil keamanan/rls-project-progress.sql jwt_full_name      '\$\$;'
ambil keamanan/rls-lingkup-project.sql  jwt_user_id        '\$\$;'
ambil keamanan/rls-lingkup-project.sql  lingkup_semua      '\$\$;'
ambil keamanan/rls-lingkup-project.sql  lingkup_divisi     '\$\$;'
ambil keamanan/rls-lingkup-project.sql  boleh_lihat_project '\$\$;'
ambil keamanan/rls-nyalakan.sql         boleh_lihat_baris  '\$\$;'
ambil keamanan/rls-nyalakan.sql         buang_policy_lama  'END \$fn\$;'
psql -v ON_ERROR_STOP=1 -q -d uji -f "$FOND"
psql -q -d uji -c "GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;"

echo "▶ menerapkan berkas keamanan yang diuji"
psql -v ON_ERROR_STOP=1 -q -d uji -f "$REPO/sql/keamanan/kunci-tabel-lanjutan.sql"   > /dev/null
psql -v ON_ERROR_STOP=1 -q -d uji -f "$REPO/sql/keamanan/kunci-tabel-lanjutan-2.sql" > /dev/null
psql -v ON_ERROR_STOP=1 -q -d uji -f "$REPO/sql/keamanan/kunci-tabel-lanjutan-3.sql" > /dev/null

echo "▶ mengisi data uji"
psql -v ON_ERROR_STOP=1 -q -d uji -f "$UJI/02-seed.sql"
psql -q -d uji <<'SQL'
INSERT INTO piket_tamu_detail (nama_sales, sales_division, tamu_instansi)
  VALUES ('', '', 'Baris nama kosong'), (NULL, NULL, 'Baris nama NULL');
INSERT INTO tickets (sales_name, sales_division, created_by, title)
  VALUES ('', '', '', 'Tiket nama kosong');
SQL

echo "▶ menjalankan uji perilaku"
echo
psql -d uji -f "$UJI/03-uji.sql" 2>&1 | grep -v '^CREATE FUNCTION'

echo
echo "▶ Yang harus terlihat pada hasil di atas:"
echo "   A. kolom 'anon(blm login)' NOL di setiap baris."
echo "   B. tickets & project_requests hanya admin; reminders admin + manager."
echo "   C. 'Sales B(BUKAN)' ditolak di kedua baris."
echo "   D. UPDATE & DELETE activity_logs ditolak, termasuk untuk admin."
echo "   F. dua kolom terakhir ditolak (tidak boleh nyelonong / memalsukan)."
