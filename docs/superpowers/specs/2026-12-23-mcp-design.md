# MCP buat ngelola data portfolio

**Tujuan:** AI agent bisa baca, ngisi, dan ngubah data portfolio tanpa lewat admin. Disetujui user 2026-12-23.

## Cakupan

- Cari, tambah, ubah: projects, work history, education, skills. Baca dan ubah: profile. Baca saja: media.
- Teks panjang (`description`, `bio`) diisi lewat tool `setText` yang nerima Markdown.
- Agent diarahin nyimpen draft, dan publish cuma kalau disuruh. Ini petunjuk, bukan larangan teknis. Profile nggak punya draft.
- Izin diatur per kunci API di admin. `setText` ikut izin update koleksinya.

Nggak termasuk: hapus data, upload gambar, akses ke users, ubah skema.

## Pendekatan

1. **Plugin resmi `@payloadcms/plugin-mcp` (dipilih).** Versinya sama dengan Payload, tool dan kuncinya sudah jadi.
2. Server MCP terpisah di atas REST API. Lebih bebas, tapi semua tool ditulis dan dirawat sendiri.

## Keamanan

Kunci MCP nggak boleh jadi login di REST API biasa, karena di sana izin per kunci nggak berlaku. Payload 3.97 sudah ngecualiin koleksi `payload-mcp-api-keys` dari login API key; di sini cukup dijaga tes.
