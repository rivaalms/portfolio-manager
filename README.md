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
| `GET /api/projects?where[workHistory][equals]=1` | Projects dari satu work history |
| `GET /api/education` | Pendidikan, terbaru dulu |
| `GET /api/skills` | Skills, sesuai urutan di admin |

- Item ada di `docs`. Default-nya 10 per halaman; pakai `?limit=0` buat ngambil semua.
- Teks panjang tersedia sebagai HTML: `description_html` dan `bio_html`.
- Project punya `workHistory` dan `skills`, work history punya `skills`. Isinya objek lengkap, tapi kalau item yang dihubungkan masih draft, yang muncul cuma ID-nya (angka). Saring dulu sebelum ditampilkan.
- Media nerima semua jenis file, kecuali yang bisa dijalanin (HTML, JS, EXE, dan sejenisnya).
- CV di profile bisa dari `cvFile` (PDF di Media) atau `cvUrl` (link). Kalau dua-duanya ada, pakai `cvFile.url`.
- Teks khusus situs ada di profile: `pitch`, `statement`, `photoCaption`, `workIntro`, `services`, dan `interview`. Semuanya boleh kosong.
- `images` di project dan `photo` di profile cuma nerima gambar. `media` di work history dan education nerima file apa pun, jadi cek `mimeType` sebelum ditampilkan.
- Di project, `year` wajib diisi waktu publish. `shortName`, `result`, `client`, dan `role` boleh kosong.
- `email` dan `phone` cuma ada kalau "Tampilkan ke publik" dinyalain di Profile.
- Tipe TypeScript buat web portfolio ada di `src/payload-types.ts`.

## Isi data lewat AI agent (MCP)

Alamatnya `/api/mcp`. Agent bisa cari, tambah, dan ubah projects, work history, education, dan skills, ubah profile, dan baca media. Hapus data dan upload file tetap lewat admin.

1. Di admin, buka **API Keys** (grup MCP), bikin kunci baru, nyalain **Enable API Key**, lalu centang izin yang dibutuhin.
2. Salin kuncinya dan sambungin agent-nya. Contoh buat Claude Code:

   ```bash
   claude mcp add --transport http portfolio http://localhost:3000/api/mcp --header "Authorization: Bearer KUNCI"
   ```

- Perubahan disimpan sebagai draft, kecuali agent-nya ngirim `_status: "published"`. Agent diarahin buat publish cuma kalau disuruh.
- Profile nggak punya draft, jadi perubahannya langsung publik.
- Deskripsi dan bio diisi lewat tool `setText` pakai Markdown.
- Kunci ini sama kuatnya dengan izin yang dicentang. Jangan masuk ke Git, dan hapus di admin kalau bocor.

## Ubah struktur data

Setelah ngubah file di `src/collections` atau `src/globals`:

1. `pnpm generate:types`
2. `pnpm payload migrate:create nama-perubahan`, supaya database produksi ikut berubah.

## Deploy

Tiap push ke `main`, GitHub Actions bikin image Docker (linux/amd64) dan nyimpen di `ghcr.io/rivaalms/portfolio-manager`:

- `latest`: isi `main` terbaru
- `sha-xxxxxxx`: per commit
- `1.2.3`: kalau push tag Git `v1.2.3`

Cara jalaninnya di server:

1. Siapin `.env` dari `.env.example`. `SERVER_URL` harus alamat asli backoffice, sedangkan `DATABASE_URL` dan `S3_ENDPOINT` harus bisa diakses dari dalam container (jadi bukan `127.0.0.1`).
2. `docker run -d --restart unless-stopped -p 3000:3000 --env-file .env ghcr.io/rivaalms/portfolio-manager:latest`
3. **Langsung buka `/admin` dan bikin akun.** Siapa pun yang duluan bisa bikin akun pertama.

Migrasi database jalan otomatis waktu app nyala. Tanpa Docker: `pnpm install && pnpm build && pnpm start`.

File di Media bisa dibuka publik begitu di-upload, termasuk yang dipakai item draft atau belum dipakai sama sekali. Jangan upload dokumen rahasia.
