# Backoffice Portfolio: desain

Tanggal: 2026-12-22. Status: disetujui dan sudah dibangun.

Tanda **[usulan]** = keputusan Claude yang belum dibahas satu-satu, silakan dikoreksi.

## Tujuan

Satu tempat buat ngelola data resume/portfolio. Web portfolio adalah proyek terpisah yang belum dibuat, dan ngambil datanya lewat API.

- **Termasuk:** halaman admin, database, upload gambar, API publik yang cuma bisa dibaca.
- **Tidak termasuk:** web portfolio, multi-user, multi-bahasa, export PDF, blog, analytics, deploy.
- **Gagal kalau:** draft, email, atau telepon yang disembunyiin bisa dibaca publik.

## Pendekatan

| Opsi | Untung | Rugi |
|---|---|---|
| **Payload CMS (dipilih)** | Admin, login, draft, upload, urutan, dan API udah bawaan | Tampilan admin dan upgrade ngikutin Payload |
| Bikin sendiri | Bebas total | Jauh lebih banyak kode, termasuk bagian keamanan |
| Layanan jadi (mis. Sanity) | Nggak perlu hosting | Data di layanan orang, nggak punya app sendiri |

Dipilih karena hampir semua kebutuhan udah jadi fitur bawaannya.

## Stack

- Payload 3.97 + Next.js 16 + TypeScript, package manager pnpm.
- PostgreSQL 17 dari DBngin, database baru `portfolio_backoffice`. **[usulan]**
- Gambar disimpan di RustFS lewat adapter resmi `@payloadcms/storage-s3`. Alamat, bucket, dan key diatur di `.env`.
- Buat development, RustFS dijalanin dari proyek ini dengan folder data sendiri, jadi data RustFS lain di laptop nggak kesentuh. **[usulan]**
- Bucket-nya privat. Gambar dibuka lewat alamat app (`/api/media/file/...`), bukan langsung ke RustFS. **[usulan]**
- Node minimal 26.13.1 (sekarang 26.13.0), dipasang lewat nvm.
- GraphQL dimatiin, cukup REST. **[usulan]**

## Data

`*` = wajib diisi.

**Profile** (satu data, tanpa draft: begitu disimpan langsung tayang)
- nama*, headline*, bio, foto, lokasi
- email, telepon, dan masing-masing opsi "tampilkan ke publik" (default mati)
- link sosial: daftar label* + URL*

**Work history**
- perusahaan*, posisi*, lokasi, tanggal mulai*, tanggal selesai (kosong = sampai sekarang), deskripsi

**Projects**
- judul*, slug* (unik, dipakai buat URL di web), ringkasan*, deskripsi, gambar (bisa banyak), tech stack (daftar teks), link demo, link repo, featured

**Education**
- institusi*, gelar/jurusan*, tanggal mulai*, tanggal selesai, deskripsi

**Skills**
- nama*, kelompok (teks bebas, mis. "Frontend")

**Media**
- file gambar, teks alternatif*

**Users**
- satu akun admin: email + password

## Aturan

- Work history, projects, education, dan skills punya status draft/published.
- Work history dan education urut dari tanggal mulai terbaru. Projects dan skills diurutin manual lewat drag-and-drop.
- Tanggal selesai nggak boleh sebelum tanggal mulai. Semua link harus `http://` atau `https://`.
- Tanpa login: cuma bisa baca, dan cuma item published. Riwayat versi juga nggak bisa dibaca.
- Email dan telepon nggak ikut di API publik kecuali opsinya dinyalain.
- Akun admin pertama dibuat di `/admin`. Setelah itu nggak ada pendaftaran publik.

## API publik

| Endpoint | Isi |
|---|---|
| `GET /api/globals/profile` | Identitas |
| `GET /api/work-history` | Pengalaman kerja published |
| `GET /api/projects` | Projects published. Satu project: `?where[slug][equals]=...` |
| `GET /api/education` | Pendidikan published |
| `GET /api/skills` | Skills published |

- Payload ngirim 10 item per halaman secara default. Pakai `?limit=0` buat ngambil semua.
- Deskripsi dan bio tersedia sebagai HTML siap pakai (field berakhiran `_html`), karena stack web portfolio belum ditentuin. **[usulan]**
- API boleh dipanggil dari domain mana pun, karena isinya memang data publik. **[usulan]**

## Batasan yang diketahui

- **Gambar langsung publik begitu di-upload**, termasuk gambar milik project yang masih draft. Jangan upload gambar rahasia.
- **RustFS harus jalan** supaya upload dan gambar berfungsi. Data teks tetap bisa dibaca tanpa RustFS.
- **RustFS yang terpasang masih versi alpha** (1.0.0-alpha.83). Cukup buat development. Waktu deploy, bisa diganti ke penyimpanan S3 lain lewat `.env`, dengan file lama dipindahin.
- **Waktu deploy:** akun admin pertama harus langsung dibuat sebelum alamatnya disebar, karena siapa pun yang buka `/admin` duluan bisa bikin akun itu.

## Pengujian

Tes otomatis lewat API, tanpa login:
1. Item draft nggak muncul di daftar, lewat ID, maupun dengan `?draft=true`.
2. Editan draft di item yang udah published nggak bocor.
3. Email dan telepon cuma muncul kalau opsinya nyala.
4. Tambah, ubah, hapus, dan daftar akun ditolak.
5. Tanggal selesai sebelum tanggal mulai ditolak.
6. Gambar yang di-upload masuk ke RustFS dan bisa dibuka lewat alamat app.

Lalu dicek manual di browser: bikin akun, isi tiap bagian, upload gambar, publish, ubah urutan.

## Diserahkan ke pembuat

Susunan field di form, ukuran gambar turunan, dan struktur folder.
