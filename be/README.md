# NucleoMonitor API — Tugas 14

API NestJS + Prisma untuk dashboard NucleoMonitor. Registrasi dan login menerbitkan JWT HS256 selama satu jam; endpoint laporan dan AI membutuhkan Bearer token.

## Setup

1. Buat database PostgreSQL `nucleomonitor`.
2. Dari root project jalankan `npm install`.
3. Salin `be/.env.example` menjadi `be/.env`, atur `DATABASE_URL`, buat `JWT_SECRET` acak minimal 32 karakter, dan isi `GEMINI_API_KEY` untuk fitur AI.
4. Dari folder `be`, jalankan `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`, lalu `npm run dev`.
5. Dari root project di terminal lain jalankan `npm run dev:fe`.

Base URL: `http://localhost:3000/api`.

## Endpoint

| Method | Path | Akses | Keterangan |
| --- | --- | --- | --- |
| POST | `/auth/register` | Publik | Registrasi akun |
| POST | `/auth/login` | Publik | Login dan memperoleh token |
| GET | `/auth/me` | JWT | Profil akun aktif |
| GET | `/facilities` | Publik | Referensi fasilitas |
| GET | `/monitoring` | Publik | Referensi pemantauan |
| GET | `/community-notes` | Publik | Catatan komunitas |
| GET/POST | `/reports` | JWT | Daftar atau buat laporan |
| GET/PUT/DELETE | `/reports/:id` | JWT | Baca, ubah, atau hapus laporan |
| POST | `/ai/report-draft` | JWT | Membuat draf laporan dari deskripsi 10–2.000 karakter |

Endpoint AI meminta kategori, prioritas, ringkasan, dan deskripsi berformat JSON dari Gemini. Batasnya 10 permintaan per menit per IP dan timeout 20 detik. Respons provider tidak diteruskan langsung ke klien. Atur model dengan `GEMINI_MODEL` (default `gemini-3.8-flash`).
