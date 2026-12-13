# NucleoMonitor — Tugas 14: Integrasi Layanan AI

Kelanjutan aplikasi pemantauan PLTN edukatif dari Week 13. Tugas ini menambahkan asisten AI yang membantu menyusun draf laporan lingkungan. Data dan angka di aplikasi adalah simulasi.

## Menjalankan aplikasi

1. Pasang Node.js dan PostgreSQL, lalu buat database `nucleomonitor`.
2. Dari folder `14`, jalankan `npm install`.
3. Salin `be/.env.example` ke `be/.env`. Isi `DATABASE_URL`, `JWT_SECRET` acak minimal 32 karakter, dan `GEMINI_API_KEY`. Buat API key melalui Google AI Studio. Kunci hanya dibaca backend.
4. Dari folder `be`, jalankan `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`, lalu `npm run dev`.
5. Dari folder `14` di terminal lain, jalankan `npm run dev:fe` dan buka `http://localhost:5173`.
6. Daftar/masuk, buka halaman Laporan, tulis deskripsi minimal 10 karakter, lalu pilih **Bantu susun draf dengan AI**. Periksa dan sunting hasil sebelum memilih **Buat Laporan**.

## Integrasi AI

Frontend mengirim deskripsi ke `POST /api/ai/report-draft`. Endpoint dilindungi JWT, menerima teks maksimal 2.000 karakter, dan membatasi hingga 10 permintaan per menit per IP. Backend menghubungi Gemini memakai `GEMINI_API_KEY` dari environment, batas waktu 20 detik, serta meminta keluaran JSON terstruktur. Backend menormalisasi kategori, prioritas, ringkasan, dan deskripsi sebelum mengirimkannya ke browser. Browser menampilkan usulan sebagai draf; AI tidak pernah menyimpan laporan. Penyimpanan tetap terjadi hanya ketika pengguna mengirim formulir laporan.

Lihat [laporan desain, risiko, dan panduan pemeriksaan manual](docs/ai-integration.md).
