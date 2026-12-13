# Audit performa — NucleoMonitor Week 13

## Status pengukuran

Pengukuran Lighthouse sebelum dan sesudah belum dapat dilakukan pada lingkungan pengerjaan ini. Tailwind Browser dimuat dari jsDelivr dan tool Lighthouse/browser tidak tersedia; akses npm registry juga ditolak. Skor tidak diperkirakan atau direka.

| Kondisi | Performance | LCP | CLS | TBT | Catatan |
| --- | ---: | ---: | ---: | ---: | --- |
| Sebelum optimisasi | Belum diukur | — | — | — | Ambil dari baseline Week 12 |
| Sesudah optimisasi | Belum diukur | — | — | — | Ambil setelah perubahan Week 13 |

## Cara mengambil skor dan bukti

1. Jalankan backend dan frontend, lalu buka halaman dashboard pada Chrome.
2. Buka DevTools → **Lighthouse**, pilih **Performance** dan perangkat **Mobile**, lalu jalankan audit dengan kondisi yang sama untuk baseline Week 12 dan Week 13.
3. Catat Performance, LCP, CLS, dan TBT pada tabel di atas. Simpan laporan atau screenshot masing-masing hasil ke folder ini dengan nama `lighthouse-before.png` dan `lighthouse-after.png`.
4. Jalankan `cd fe && npm test`; simpan screenshot hasil terminal sebagai `tests.png`.
5. Catat URL halaman dan mode audit (mobile/desktop) agar perbandingannya dapat diulang.

## Perubahan yang diharapkan untuk diukur

- Lazy loading dan async decoding menunda kerja gambar di luar viewport awal.
- Debounce pencarian mengurangi frekuensi pemfilteran dan render selama pengguna mengetik.

Dampak pada skor harus disimpulkan dari pengukuran berpasangan, dengan kondisi jaringan dan perangkat yang sama.
