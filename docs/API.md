# Dokumentasi REST API DOLAN (Digital Olah Logika Ajar Nusantara)

Dokumen ini menjadi kontrak resmi antara tim **Backend (`api/`)**, **Web Dashboard & Smartboard (`web/`)**, dan **Aplikasi Siswa (`Pemrograman Mobile`)**. Tim mobile dapat langsung mengintegrasikan aplikasi dengan membaca dokumen ini tanpa membaca kode sumber backend.

---

## 1. Informasi Umum & Akses Jaringan

- **Base URL Lokal (Laptop):** `http://localhost:5000`
- **Base URL Akses HP (Wi-Fi yang sama):** `http://<IP-WIFI-LAPTOP>:5000`
  - Cek IP Wi-Fi laptop Windows melalui `ipconfig` (lihat `IPv4 Address`, contoh `192.168.1.15`).
  - Server sudah dikonfigurasi mendengarkan `0.0.0.0` dan mengaktifkan **CORS** (`CORS_ORIGIN=*` secara default) agar dapat diakses langsung dari HP / Expo Go.
- **Content-Type:** `application/json`
- **Autentikasi:**
  - Endpoint bertanda 🔒 membutuhkan token **Guru**: `Authorization: Bearer <tokenGuru>`
  - Endpoint bertanda 🔑 membutuhkan token **Siswa**: `Authorization: Bearer <tokenSiswa>`

---

## 2. Format Standar Respons JSON

Seluruh endpoint REST API mengembalikan format JSON yang seragam:

```json
// Sukses (200 / 201)
{
  "data": { ... },
  "pesan": "Keterangan singkat hasil operasi"
}

// Gagal (400 / 401 / 403 / 404 / 500)
{
  "data": null,
  "pesan": "Alasan kegagalan yang jelas"
}
```

> **Aturan Wajib:** Bentuk respons `{ data, pesan }` tidak boleh diubah diam-diam. Setiap perubahan wajib dicatat pada bagian **Riwayat Perubahan** di bawah dan diinformasikan ke tim mobile.

---

## 3. Warna & Identitas Resmi Tim A–D

Warna tim berikut **wajib identik** antara Smartboard web dan Aplikasi Mobile:

| Kode | Nama Tim | Warna Latar (`bg`) | Warna Teks (`fg`) |
|---|---|---|---|
| `A` | Komering | `#A5B4FC` | `#1E1B4B` |
| `B` | Ogan | `#FDBA74` | `#431407` |
| `C` | Lematang | `#5EEAD4` | `#042F2E` |
| `D` | Musi | `#F9A8D4` | `#500724` |

---

## 4. Endpoint Kesehatan Server

### `GET /api/health`
Memeriksa status API dan koneksi database MySQL.

- **Auth:** Tidak diperlukan
- **Respons Sukses (200):**
```json
{
  "data": {
    "database": "Terhubung"
  },
  "pesan": "Backend dan database DOLAN berjalan dengan baik."
}
```

---

## 5. Endpoint Guru & Smartboard (`/api/...`)

> **Catatan:** Endpoint di bagian ini digunakan oleh Web Dashboard Guru & Smartboard. `POST /api/auth/login` sudah aktif; endpoint CRUD lainnya mengikuti kontrak spesifikasi Bab 6 codebase DOLAN (dikelola oleh Anggota 1).

### `POST /api/auth/login`
Login guru dengan email dan kata sandi.

- **Auth:** Tidak diperlukan
- **Body:**
```json
{
  "email": "guru@dolan.sch.id",
  "password": "password123"
}
```
- **Respons Sukses (200):**
```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "guru": {
      "id": 1,
      "nama": "Budi Santoso",
      "email": "guru@dolan.sch.id",
      "mapel": "Matematika",
      "sekolah": "SMA N 1 OKU"
    }
  },
  "pesan": "Login berhasil."
}
```
- **Respons Gagal (400):** `{ "pesan": "Email dan password wajib diisi." }`
- **Respons Gagal (401):** `{ "pesan": "Email atau password salah." }`

### `POST /api/auth/pairing` 🔒
Menghubungkan perangkat smartboard dengan kode pairing.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body:**
```json
{
  "nama": "Smartboard Lab Komputer",
  "kodePairing": "SB-8821"
}
```
- **Respons Sukses (200):**
```json
{
  "data": {
    "id": 1,
    "nama": "Smartboard Lab Komputer",
    "kodePairing": "SB-8821",
    "terakhirAktif": "2026-12-10T08:00:00.000Z"
  },
  "pesan": "Smartboard berhasil terhubung."
}
```
- **Respons Gagal (401 / 404):**
```json
{ "data": null, "pesan": "Kode pairing tidak ditemukan." }
```

### `GET /api/kuis` 🔒
Mengambil daftar kuis milik guru yang sedang login.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):**
```json
{
  "data": [
    {
      "id": 1,
      "judul": "Barisan dan Deret",
      "mapel": "Matematika",
      "bab": "Bab 1",
      "kelasSasaran": "XI IPA 2",
      "status": "siap"
    }
  ],
  "pesan": "Daftar kuis berhasil diambil."
}
```
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token guru tidak valid." }`

### `POST /api/kuis` 🔒
Membuat kuis baru.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body:**
```json
{
  "judul": "Bangun Datar",
  "mapel": "Matematika",
  "bab": "Bab 2",
  "kelasSasaran": "XI IPA 2",
  "status": "draf"
}
```
- **Respons Sukses (201):**
```json
{
  "data": {
    "id": 2,
    "judul": "Bangun Datar",
    "mapel": "Matematika",
    "bab": "Bab 2",
    "kelasSasaran": "XI IPA 2",
    "status": "draf"
  },
  "pesan": "Kuis berhasil dibuat."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Judul kuis wajib diisi." }`

### `GET /api/kuis/:id` 🔒
Mengambil detail kuis beserta seluruh daftar soalnya.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):**
```json
{
  "data": {
    "id": 1,
    "judul": "Barisan dan Deret",
    "mapel": "Matematika",
    "status": "siap",
    "soal": []
  },
  "pesan": "Detail kuis berhasil diambil."
}
```
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kuis tidak ditemukan." }`

### `PUT /api/kuis/:id` 🔒 & `DELETE /api/kuis/:id` 🔒
Mengubah atau menghapus kuis berdasarkan `id`.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body (`PUT`):** `{ "judul": "Barisan Aritmatika", "status": "siap" }`
- **Respons Sukses (200):** `{ "data": { "id": 1 }, "pesan": "Kuis berhasil diperbarui." }` / `"Kuis berhasil dihapus."`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kuis tidak ditemukan." }`

### `POST /api/soal` 🔒
Menambah satu butir soal ke kuis (wajib tepat satu kunci jawaban).

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body:**
```json
{
  "kuisId": 1,
  "tipe": "pilihan_ganda",
  "teks": "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
  "bloom": "C3",
  "kesulitan": "sedang",
  "durasiDetik": 30,
  "pembahasan": "Sn = n/2 * (2a + (n-1)b) = 5 * (4 + 18) = 110",
  "opsi": [
    { "huruf": "A", "teks": "100", "kunci": false },
    { "huruf": "B", "teks": "110", "kunci": true },
    { "huruf": "C", "teks": "120", "kunci": false },
    { "huruf": "D", "teks": "90", "kunci": false }
  ]
}
```
- **Respons Sukses (201):**
```json
{
  "data": {
    "id": 12,
    "teks": "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?"
  },
  "pesan": "Soal tersimpan"
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Harus ada tepat satu kunci jawaban" }`

### `PUT /api/soal/:id` 🔒 & `DELETE /api/soal/:id` 🔒
Mengubah atau menghapus soal berdasarkan `id`.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):** `{ "data": { "id": 12 }, "pesan": "Soal berhasil diperbarui." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Soal tidak ditemukan." }`

### `GET /api/kelas` 🔒 & `POST /api/kelas` 🔒
Mengambil daftar kelas guru atau membuat kelas baru (otomatis menghasilkan `kodeGabung`).

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body (`POST`):**
```json
{
  "nama": "XI IPA 2",
  "tahunAjaran": "2026/2027"
}
```
- **Respons Sukses (201):**
```json
{
  "data": {
    "id": 2,
    "nama": "XI IPA 2",
    "tahunAjaran": "2026/2027",
    "kodeGabung": "KLS-7Q2"
  },
  "pesan": "Kelas berhasil dibuat."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Nama kelas wajib diisi." }`

### `PUT /api/kelas/:id` 🔒 & `DELETE /api/kelas/:id` 🔒
Mengubah atau menghapus kelas.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):** `{ "data": { "id": 2 }, "pesan": "Kelas berhasil diperbarui." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kelas tidak ditemukan." }`

### `GET /api/kelas/:id/siswa` 🔒 & `POST /api/kelas/:id/siswa` 🔒
Mengambil daftar siswa dalam kelas atau menambahkan siswa baru (tanpa password).

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body (`POST`):**
```json
{
  "nama": "Rara Anggraini",
  "nis": "20261040",
  "timDefault": "A"
}
```
- **Respons Sukses (201):**
```json
{
  "data": {
    "id": 41,
    "kelasId": 2,
    "nama": "Rara Anggraini",
    "nis": "20261040",
    "timDefault": "A"
  },
  "pesan": "Siswa berhasil ditambahkan."
}
```
- **Respons Gagal (400 / 404):** `{ "data": null, "pesan": "NIS sudah terdaftar di kelas ini." }`

### `PUT /api/siswa/:id` 🔒 & `DELETE /api/siswa/:id` 🔒
Mengubah atau menghapus data siswa.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):** `{ "data": { "id": 41 }, "pesan": "Data siswa berhasil diperbarui." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Siswa tidak ditemukan." }`

### `GET /api/sesi?status=` 🔒 & `POST /api/sesi` 🔒
Mengambil daftar sesi (opsional filter `status`: `draf`, `terjadwal`, `berlangsung`, `selesai`) atau membuat sesi permainan baru (mengembalikan `kodeRoom`).

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Body (`POST`):**
```json
{
  "kuisId": 1,
  "kelasId": 2,
  "nama": "Speed Clash Matematika Bab 1",
  "template": "speed_clash",
  "mode": "arena"
}
```
- **Respons Sukses (201):**
```json
{
  "data": {
    "id": 5,
    "nama": "Speed Clash Matematika Bab 1",
    "template": "speed_clash",
    "mode": "arena",
    "kodeRoom": "482913",
    "status": "terjadwal"
  },
  "pesan": "Sesi berhasil dibuat."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "kuisId, kelasId, dan template wajib diisi." }`

### `PUT /api/sesi/:id` 🔒 & `DELETE /api/sesi/:id` 🔒
Mengubah atau menghapus sesi.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):** `{ "data": { "id": 5 }, "pesan": "Sesi berhasil diperbarui." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Sesi tidak ditemukan." }`

### `GET /api/laporan/kelas/:id` 🔒
Mengambil rekap akurasi siswa per level taksonomi Bloom (C1–C6) untuk satu kelas.

- **Header:** `Authorization: Bearer <tokenGuru>`
- **Respons Sukses (200):**
```json
{
  "data": {
    "kelasId": 2,
    "akurasiBloom": [
      { "bloom": "C1", "persenBenar": 85, "jumlahJawaban": 40 },
      { "bloom": "C3", "persenBenar": 62, "jumlahJawaban": 32 }
    ]
  },
  "pesan": "Laporan kelas berhasil diambil."
}
```
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kelas tidak ditemukan." }`

---

## 6. Endpoint Aplikasi Mobile Siswa (`/api/mobile/...`)

Seluruh endpoint di bawah ini **sudah terimplementasi** di `api/src/routes/mobile.routes.js` dan `api/src/controllers/mobile.controller.js`.

---

### `POST /api/mobile/masuk`
Siswa masuk menggunakan kode kelas (`kelas.kode_gabung`) dan NIS (tanpa password). Memperbarui kolom `login_terakhir` dan mengembalikan token JWT siswa.

- **Auth:** Tidak diperlukan
- **Body:**
```json
{
  "kodeKelas": "KLS-7Q2",
  "nis": "20261040"
}
```
- **Respons Sukses (200):**
```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "siswa": {
      "id": 41,
      "nama": "Rara Anggraini",
      "kelas": "XI IPA 2",
      "tim": "A"
    }
  },
  "pesan": "Berhasil masuk"
}
```
- **Respons Gagal (400):**
```json
{
  "data": null,
  "pesan": "Kode kelas dan NIS wajib diisi."
}
```
- **Respons Gagal (404):**
```json
{
  "data": null,
  "pesan": "Kode kelas atau NIS tidak ditemukan"
}
```

---

### `GET /api/mobile/beranda` 🔑
Mengambil ringkasan beranda siswa: profil siswa + info warna tim, daftar sesi berstatus `berlangsung` di kelasnya, statistik ringkas, dan riwayat latihan terakhir.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Respons Sukses (200):**
```json
{
  "data": {
    "siswa": {
      "id": 41,
      "nama": "Rara Anggraini",
      "nis": "20261040",
      "kelasId": 2,
      "kelas": "XI IPA 2",
      "tim": "A",
      "timInfo": {
        "kode": "A",
        "nama": "Komering",
        "bg": "#A5B4FC",
        "fg": "#1E1B4B"
      }
    },
    "sesiBerlangsung": [
      {
        "id": 5,
        "nama": "Speed Clash Matematika Bab 1",
        "template": "speed_clash",
        "mode": "arena",
        "kodeRoom": "482913",
        "status": "berlangsung",
        "mulaiAt": "2026-12-10T07:30:00.000Z",
        "kuisId": 1,
        "kuisJudul": "Barisan dan Deret",
        "mapel": "Matematika"
      }
    ],
    "statistik": {
      "totalLatihan": 3,
      "rataRataSkor": 85,
      "totalSesiDiikuti": 2,
      "totalPoinSesi": 1850,
      "totalJawaban": 24,
      "akurasiPersen": 83
    },
    "latihanTerakhir": {
      "id": 12,
      "kuisId": 1,
      "judulKuis": "Barisan dan Deret",
      "mapel": "Matematika",
      "skor": 90,
      "mulaiAt": "2026-12-09T14:00:00.000Z",
      "selesaiAt": "2026-12-09T14:08:00.000Z"
    }
  },
  "pesan": "Data beranda berhasil diambil."
}
```
- **Respons Gagal (401):**
```json
{
  "data": null,
  "pesan": "Token autentikasi siswa tidak ditemukan."
}
```
- **Respons Gagal (404):**
```json
{
  "data": null,
  "pesan": "Data siswa tidak ditemukan."
}
```

---

### `POST /api/mobile/sesi/gabung` 🔑
Mendaftarkan siswa ke tabel `peserta_sesi` menggunakan `kodeRoom`. Bersifat idempoten (jika siswa sudah bergabung sebelumnya, tetap mengembalikan 200 dengan data peserta yang ada).

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Body:**
```json
{
  "kodeRoom": "482913"
}
```
- **Respons Sukses (200):**
```json
{
  "data": {
    "sesi": {
      "id": 5,
      "nama": "Speed Clash Matematika Bab 1",
      "template": "speed_clash",
      "mode": "arena",
      "kodeRoom": "482913",
      "status": "terjadwal",
      "kuisId": 1,
      "kuisJudul": "Barisan dan Deret"
    },
    "peserta": {
      "id": 19,
      "sesiId": 5,
      "siswaId": 41,
      "tim": "A",
      "timInfo": {
        "kode": "A",
        "nama": "Komering",
        "bg": "#A5B4FC",
        "fg": "#1E1B4B"
      },
      "poin": 0,
      "tereliminasi": false
    }
  },
  "pesan": "Berhasil bergabung ke sesi."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Kode room wajib diisi." }` atau `"Sesi permainan sudah selesai."`
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`
- **Respons Gagal (403):** `{ "data": null, "pesan": "Anda tidak terdaftar di kelas untuk sesi ini." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kode room tidak ditemukan." }`

---

### `GET /api/mobile/latihan` 🔑
Mengambil daftar kuis berstatus `siap` dari guru kelas siswa yang memiliki minimal 1 soal, beserta riwayat percobaan terbaik siswa.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Respons Sukses (200):**
```json
{
  "data": [
    {
      "id": 1,
      "judul": "Barisan dan Deret",
      "mapel": "Matematika",
      "bab": "Bab 1",
      "kelasSasaran": "XI IPA 2",
      "status": "siap",
      "jumlahSoal": 10,
      "skorTerbaik": 90,
      "jumlahPercobaan": 2,
      "terakhirSelesaiAt": "2026-12-09T14:08:00.000Z"
    }
  ],
  "pesan": "Daftar latihan berhasil diambil."
}
```
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`

---

### `POST /api/mobile/latihan/:kuisId/mulai` 🔑
Memulai percobaan latihan mandiri baru (membuat baris di tabel `latihan`) dan mengembalikan daftar soal beserta opsinya **tanpa** kunci jawaban (`isKunci`) maupun `pembahasan`.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Path Parameter:** `kuisId` (integer ID kuis)
- **Body:** Tidak diperlukan (`{}`)
- **Respons Sukses (201):**
```json
{
  "data": {
    "latihanId": 15,
    "kuis": {
      "id": 1,
      "judul": "Barisan dan Deret",
      "mapel": "Matematika",
      "bab": "Bab 1"
    },
    "mulaiAt": "2026-12-10T08:15:00.000Z",
    "totalSoal": 2,
    "daftarSoal": [
      {
        "id": 101,
        "nomor": 1,
        "tipe": "pilihan_ganda",
        "teks": "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
        "bloom": "C3",
        "kesulitan": "sedang",
        "durasiDetik": 30,
        "opsi": [
          { "id": 401, "huruf": "A", "teks": "100" },
          { "id": 402, "huruf": "B", "teks": "110" },
          { "id": 403, "huruf": "C", "teks": "120" },
          { "id": 404, "huruf": "D", "teks": "90" }
        ]
      }
    ]
  },
  "pesan": "Latihan dimulai."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Kuis belum siap untuk dikerjakan." }`
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Kuis tidak ditemukan." }`

---

### `POST /api/mobile/latihan/percobaan/:id/jawab` 🔑
Mengirim satu jawaban siswa beserta tingkat keyakinan (`ragu` / `cukup` / `yakin`) untuk percobaan latihan `:id`. Kebenaran diperiksa di server dan langsung disimpan ke tabel `jawaban`. Jika seluruh soal sudah terjawab, `latihan.selesai_at` otomatis diisi.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Path Parameter:** `id` (integer `latihanId`)
- **Body (pilihan ganda / benar salah):**
```json
{
  "soalId": 101,
  "opsiId": 402,
  "waktuMs": 8450,
  "yakin": "yakin"
}
```
- **Body (soal `isian`):**
```json
{
  "soalId": 105,
  "isian": "110",
  "waktuMs": 11200,
  "yakin": "cukup"
}
```
- **Respons Sukses (200):**
```json
{
  "data": {
    "jawabanId": 88,
    "soalId": 101,
    "benar": true,
    "yakin": "yakin",
    "kunci": {
      "opsiId": 402,
      "huruf": "B",
      "teks": "110"
    },
    "pembahasan": "Sn = n/2 * (2a + (n-1)b) = 110.",
    "selesai": false,
    "skorSementara": 50,
    "progres": {
      "terjawab": 1,
      "totalSoal": 2
    }
  },
  "pesan": "Jawaban tersimpan."
}
```
- **Respons Gagal (400):**
  - `{ "data": null, "pesan": "Tingkat keyakinan (yakin) harus bernilai ragu, cukup, atau yakin." }`
  - `{ "data": null, "pesan": "Soal ini sudah dijawab pada percobaan ini." }`
  - `{ "data": null, "pesan": "Percobaan latihan ini sudah selesai." }`
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`
- **Respons Gagal (403):** `{ "data": null, "pesan": "Anda tidak memiliki akses ke percobaan latihan ini." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Percobaan latihan tidak ditemukan." }`

---

### `GET /api/mobile/latihan/percobaan/:id/hasil` 🔑
Mengambil hasil akhir percobaan latihan: nilai (0–100), akurasi per level taksonomi Bloom, dan daftar nomor soal yang salah beserta kunci & pembahasannya.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Path Parameter:** `id` (integer `latihanId`)
- **Respons Sukses (200):**
```json
{
  "data": {
    "latihan": {
      "id": 15,
      "kuisId": 1,
      "judulKuis": "Barisan dan Deret",
      "mapel": "Matematika",
      "bab": "Bab 1",
      "mulaiAt": "2026-12-10T08:15:00.000Z",
      "selesaiAt": "2026-12-10T08:19:20.000Z"
    },
    "nilai": 50,
    "totalSoal": 2,
    "jumlahTerjawab": 2,
    "jumlahBenar": 1,
    "jumlahSalah": 1,
    "akurasiBloom": [
      { "bloom": "C2", "total": 1, "benar": 0, "persenBenar": 0 },
      { "bloom": "C3", "total": 1, "benar": 1, "persenBenar": 100 }
    ],
    "nomorSalah": [
      {
        "nomor": 2,
        "soalId": 102,
        "teks": "Bangun datar yang memiliki 3 sisi disebut?",
        "bloom": "C2",
        "jawabanSiswa": { "opsiId": 405, "huruf": "A", "teks": "Persegi" },
        "kunciJawaban": { "opsiId": 406, "huruf": "B", "teks": "Segitiga" },
        "pembahasan": "Segitiga memiliki tiga sisi.",
        "yakin": "ragu"
      }
    ]
  },
  "pesan": "Hasil latihan berhasil diambil."
}
```
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`
- **Respons Gagal (403):** `{ "data": null, "pesan": "Anda tidak memiliki akses ke hasil latihan ini." }`
- **Respons Gagal (404):** `{ "data": null, "pesan": "Percobaan latihan tidak ditemukan." }`

---

### `GET /api/mobile/peringkat?periode=minggu` 🔑
Mengambil peringkat siswa dan peringkat tim A–D di kelas siswa berdasarkan periode.

- **Header:** `Authorization: Bearer <tokenSiswa>`
- **Query Parameter:** `periode` (`minggu` [default, 7 hari], `bulan` [30 hari], atau `semua`)
- **Respons Sukses (200):**
```json
{
  "data": {
    "periode": "minggu",
    "peringkatSiswa": [
      {
        "peringkat": 1,
        "siswaId": 41,
        "nama": "Rara Anggraini",
        "tim": "A",
        "timInfo": {
          "kode": "A",
          "nama": "Komering",
          "bg": "#A5B4FC",
          "fg": "#1E1B4B"
        },
        "totalPoin": 1850,
        "jumlahSesi": 2,
        "isSaya": true
      }
    ],
    "peringkatTim": [
      {
        "peringkat": 1,
        "tim": "A",
        "kode": "A",
        "nama": "Komering",
        "bg": "#A5B4FC",
        "fg": "#1E1B4B",
        "totalPoin": 3400,
        "jumlahAnggota": 5
      }
    ]
  },
  "pesan": "Data peringkat berhasil diambil."
}
```
- **Respons Gagal (400):** `{ "data": null, "pesan": "Parameter periode harus bernilai minggu, bulan, atau semua." }`
- **Respons Gagal (401):** `{ "data": null, "pesan": "Token siswa tidak valid." }`

---

## 7. Riwayat Perubahan

| Tanggal | Versi | Ringkasan Perubahan | Oleh |
|---|---|---|---|
| 2026-12-10 | 1.0.0 | Rilis awal seluruh endpoint `/api/mobile/*`, middleware `authSiswa`, kontrak endpoint guru, dan warna resmi tim A–D. | Anggota 2 |
