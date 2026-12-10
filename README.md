# DOLAN (Digital Olah Logika Ajar Nusantara)

Proyek platform kuis edukasi **DOLAN** (Pemrograman Web II — Pendidikan Teknologi Informasi, Universitas Nurul Huda), terdiri dari:
- `api/` — Backend REST API (Express + MySQL + Socket.io)
- `frontend/` — Web Dashboard Guru (`/guru`) & Smartboard Arena (`/arena`) menggunakan React + Vite
- `docs/` — Dokumentasi kontrak API ([API.md](docs/API.md)), event realtime ([EVENTS.md](docs/EVENTS.md)), dan koleksi Postman ([dolan.postman_collection.json](docs/dolan.postman_collection.json))

---

## Prasyarat
- **Node.js** v20 atau lebih baru
- **MySQL** (atau **XAMPP**) yang sedang berjalan

---

## Cara Menjalankan di Komputer Sendiri

### 1. Setup Database & Backend API
Pastikan layanan MySQL/XAMPP sudah berjalan, lalu masuk ke folder `api/`:

```bash
cd api
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

Keterangan script database di `api/`:
- `npm run migrate` — membuat database `dolan` (sesuai `DB_NAME` di `.env`) dan menjalankan `api/database/schema.sql` (`CREATE TABLE IF NOT EXISTS`, aman dijalankan ulang)
- `npm run migrate:fresh` — menghapus semua tabel lama lalu membuat ulang dari `api/database/schema.sql`
- `npm run seed` — mengisi data contoh dari `api/database/seed.sql` (1 guru, 2 kelas, 3 kuis, 9 soal + opsi, 20 siswa, contoh sesi & jawaban)
- `npm run db:setup` — menjalankan `migrate` lalu `seed` sekaligus
- `npm run test-db` — menguji koneksi database

Server API berjalan di **`http://localhost:5000`** (cek kesehatan di `http://localhost:5000/api/health`).

### 2. Jalankan Frontend Web
Buka terminal baru di root repositori:

```bash
cp .env.example .env
npm install
npm run dev
```

Akses aplikasi di browser:
- **Dashboard Guru:** `http://localhost:5173/GameEdu/guru`
- **Smartboard Arena:** `http://localhost:5173/GameEdu/arena`

### 3. Akun Contoh (Hasil `npm run seed`)
- **Login Guru (`POST /api/auth/login`):**
  - Email: `guru@dolan.com`
  - Password: `Guru12345!`
- **Login Siswa (`POST /api/mobile/masuk`):**
  - Kelas XI IPA 1 (`KLS-7Q1`): NIS `20261001` s.d. `20261010`
  - Kelas XI IPA 2 (`KLS-7Q2`): NIS `20262001` s.d. `20262010`
