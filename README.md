# Portfolio Backoffice

Tempat ngelola data portfolio (identitas, work history, projects, education, skills). Web portfolio ngambil datanya lewat API. Dibangun dengan Payload CMS, PostgreSQL, dan RustFS.

## Jalanin di laptop

Butuh Node 26.13.1+, pnpm, PostgreSQL, dan RustFS.

1. `pnpm install`
2. Salin `.env.example` jadi `.env`, lalu isi `PAYLOAD_SECRET` dan `S3_SECRET_ACCESS_KEY`.
3. Bikin database `portfolio_backoffice` (dan `portfolio_backoffice_test` buat tes).
4. Terminal pertama: `pnpm storage` (RustFS, datanya di `.data/rustfs`).
5. Terminal kedua: `pnpm dev`, lalu buka http://localhost:3000.

Tabel dibuat otomatis waktu development. Tes: `pnpm test` (RustFS harus jalan; database `_test` dikosongin tiap kali tes).

## API publik

Tanpa login, cuma bisa baca, dan cuma item published.

| Endpoint | Isi |
|---|---|
| `GET /api/globals/profile` | Identitas |
| `GET /api/work-history` | Pengalaman kerja, terbaru dulu |
| `GET /api/projects` | Projects, sesuai urutan di admin |
| `GET /api/projects?where[slug][equals]=toko-online` | Satu project |
| `GET /api/education` | Pendidikan, terbaru dulu |
| `GET /api/skills` | Skills, sesuai urutan di admin |

- Item ada di `docs`. Default-nya 10 per halaman; pakai `?limit=0` buat ngambil semua.
- Teks panjang tersedia sebagai HTML: `description_html` dan `bio_html`.
- `email` dan `phone` cuma ada kalau "Tampilkan ke publik" dinyalain di Profile.
- Tipe TypeScript buat web portfolio ada di `src/payload-types.ts`.

## Ubah struktur data

Setelah ngubah file di `src/collections` atau `src/globals`:

1. `pnpm generate:types`
2. `pnpm payload migrate:create nama-perubahan`, supaya database produksi ikut berubah.

## Deploy

1. Isi `.env` di server. `SERVER_URL` harus alamat asli backoffice, dan `S3_*` bisa diarahin ke RustFS atau layanan S3 lain.
2. `pnpm install && pnpm payload migrate && pnpm build && pnpm start`
3. **Langsung buka `/admin` dan bikin akun.** Siapa pun yang duluan bisa bikin akun pertama.

Gambar bisa dibuka publik begitu di-upload, termasuk gambar milik project draft.
