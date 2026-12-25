# Work Management Platform

Platform kerja internal tim PTS IndoVisual: ticketing, request schedule, request design
project, project progress, daily report, piket showroom, KPI, insentif, Learning Center,
dan perangkat bantu desain audio visual (Desain 3D, LED Configurator, Single Line Diagram).

> **© 2026 DWP / IndoVisual Professional Tools. Seluruh hak dilindungi.**
> Perangkat lunak proprietary. Repositori ini bersifat publik semata untuk keperluan
> hosting dan tidak memberi izin untuk menyalin, memakai, memodifikasi, atau
> mendistribusikan kode. Lihat [LICENSE](LICENSE).

## Teknologi

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (PostgreSQL dan
Storage), three.js. Aplikasi berjalan di Vercel; versi Android ada di folder `android/`.

## Menjalankan di komputer lokal

Diperlukan Node.js 22 atau lebih baru.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Isi `.env.local` dengan nilai dari proyek Supabase untuk pengembangan. Jangan memakai
kunci basis data produksi.

## Pemeriksaan sebelum mengirim perubahan

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Keempatnya juga dijalankan otomatis oleh GitHub Actions pada setiap pull request.

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Susunan folder, alur permintaan, dan aturan struktur kode |
| [SECURITY.md](SECURITY.md) | Pengamanan yang diterapkan, batasannya, dan cara melaporkan masalah |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Pemasangan, variabel lingkungan, pemantauan, dan rilis Android |
| [uji/README.md](uji/README.md) | Cakupan dan cara menulis tes |
| [sql/README.md](sql/README.md) | Pengelolaan skema basis data |
| [docs/BACKUP-DB.md](docs/BACKUP-DB.md) | Pencadangan dan pemulihan basis data |
| [docs/EKSPOR-DB.md](docs/EKSPOR-DB.md) | Pemindahan basis data ke proyek lain |
| [docs/ROTASI-KUNCI.md](docs/ROTASI-KUNCI.md) | Prosedur penggantian kunci Supabase |
