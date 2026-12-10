# Dokumentasi Event Realtime Socket.io DOLAN

Dokumen ini menjelaskan protokol komunikasi realtime (**Socket.io**) antara **Backend (`api/src/realtime/`)**, **Smartboard Web (`/arena`)**, dan **Aplikasi Mobile Siswa**.

---

## 1. Koneksi Socket.io

- **Server URL:** `http://localhost:5000` (atau `http://<IP-WIFI-LAPTOP>:5000` dari HP)
- **Library:** `socket.io` v4 (kompatibel dengan `socket.io-client` v4 di React & React Native)
- **CORS:** Diizinkan sesuai `CORS_ORIGIN` (default `*`).

Contoh inisialisasi di klien:
```js
import { io } from "socket.io-client";

const socket = io("http://<IP-WIFI-LAPTOP>:5000", {
  transports: ["websocket", "polling"]
});
```

---

## 2. Dua Aturan Keamanan Realtime (Wajib)

1. **Kunci jawaban TIDAK PERNAH dikirim sebelum `answer:reveal`.**
   Payload event `question:show` hanya mengirim `{ soalId, nomor, totalSoal, tipe, teks, bloom, durasiDetik, opsi: [{ id, huruf, teks }] }` tanpa `isKunci` dan tanpa `pembahasan`. Kunci dan pembahasan baru dikirim pada event `answer:reveal` (ke smartboard) dan `answer:result` (ke HP siswa).
2. **Skor/poin dihitung sepenuhnya di server.**
   Aplikasi siswa hanya mengirim pilihan jawaban (`opsiId` / `opsi` / `isian`) dan durasi waktu (`waktuMs`). Server memvalidasi kebenaran jawaban dari database, menghitung poin kecepatan (`500–1000` poin jika benar, `0` jika salah), serta menyimpannya ke tabel `jawaban` dan `peserta_sesi`.

---

## 3. Alur Sesi Speed Clash & Rebut Sawah

```mermaid
sequenceDiagram
    participant G as Web Guru
    participant SB as Smartboard (/arena)
    participant API as Backend API + Socket.io
    participant HP as Aplikasi Siswa (Mobile)

    G->>API: POST /api/sesi (kuis, kelas, template)
    API-->>G: sesi tersimpan, kodeRoom = 482913
    SB->>API: room:join { kodeRoom, role: "host" }
    HP->>API: room:join { kodeRoom, token }
    API-->>SB: room:player-joined { siswaId, nama, tim, totalPeserta }

    SB->>API: game:start { sesiId }
    API-->>SB: game:start { sesiId, template, totalSoal }
    API-->>HP: game:start { sesiId, template, totalSoal }
    Note over API: Jika template = rebut_sawah, kirim sawah:update papan 5x5
    API-->>SB: question:show (tanpa kunci)
    API-->>HP: question:show (tanpa kunci)

    HP->>API: answer:submit { soalId, opsiId, waktuMs }
    API-->>SB: answer:count { sudah, total }

    SB->>API: answer:reveal { soalId }
    API-->>SB: answer:reveal { soalId, kunci, pembahasan }
    API-->>HP: answer:result { soalId, benar, poin, totalPoin, kunci, pembahasan }
    API-->>SB: leaderboard:update [{ siswaId, nama, tim, poin }]
    API-->>HP: leaderboard:update [{ siswaId, nama, tim, poin }]

    opt Mode Rebut Sawah
        HP->>API: sawah:pick { baris, kolom }
        API-->>SB: sawah:update { petak, papan, timGiliran, skorTim }
        API-->>HP: sawah:update { petak, papan, timGiliran, skorTim }
    end

    SB->>API: question:next {}
    Note over API: Jika soal habis, kirim game:end
    API-->>SB: game:end { sesiId, juara, skorAkhir, skorTim }
    API-->>HP: game:end { sesiId, juara, skorAkhir, skorTim }
```

---

## 4. Ringkasan Daftar Event

| Event | Arah | Deskripsi Singkat |
|---|---|---|
| `room:join` | HP / Smartboard → Server | Bergabung ke room permainan dengan `kodeRoom` |
| `room:player-joined` | Server → Smartboard | Notifikasi siswa baru bergabung ke lobby |
| `room:error` | Server → Pengirim | Pesan error jika aksi socket tidak valid |
| `game:start` | Smartboard → Server → Semua | Memulai sesi permainan & menyiapkan papan/soal |
| `question:show` | Server → Semua | Menampilkan soal aktif (tanpa kunci jawaban) |
| `answer:submit` | HP → Server | Siswa mengirim pilihan jawaban dan `waktuMs` |
| `answer:count` | Server → Smartboard | Progress jumlah siswa yang sudah menjawab |
| `answer:reveal` | Smartboard → Server → Smartboard | Membuka kunci jawaban & pembahasan di arena |
| `answer:result` | Server → HP (per siswa) | Hasil benar/salah, poin didapat, kunci, pembahasan |
| `leaderboard:update` | Server → Semua | Daftar peringkat sementara peserta |
| `sawah:pick` | HP kapten → Server | Memilih petak sawah (baris 1–5, kolom 1–5) |
| `sawah:update` | Server → Semua | Pembaruan kepemilikan papan sawah & giliran tim |
| `question:next` | Smartboard → Server | Pindah ke soal berikutnya (atau akhiri game) |
| `game:end` | Server → Semua | Permainan selesai beserta juara dan skor akhir |

---

## 5. Detail Payload Setiap Event

### `room:join` (Client → Server)
- **Dari HP Siswa:**
```json
{
  "kodeRoom": "482913",
  "token": "eyJhbGciOi..."
}
```
- **Dari Smartboard (Host):**
```json
{
  "kodeRoom": "482913",
  "role": "host",
  "kodePairing": "SB-8821"
}
```
- **Acknowledgement (opsional):** `{ "ok": true, "sesi": { ... }, "siswa": { ... } }` atau `{ "ok": false, "pesan": "..." }`.

---

### `room:player-joined` (Server → Smartboard)
Dikirim ke smartboard host setiap kali ada siswa berhasil masuk room.
```json
{
  "siswaId": 41,
  "nama": "Rara Anggraini",
  "tim": "A",
  "totalPeserta": 12
}
```

---

### `room:error` (Server → Pengirim)
Dikirim bila payload tidak valid, token ditolak, bukan giliran tim, atau terjadi pelanggaran aturan.
```json
{
  "pesan": "Anda sudah menjawab soal ini."
}
```

---

### `game:start`
- **Smartboard → Server:**
```json
{
  "sesiId": 5
}
```
- **Server → Semua (setelah validasi & ubah status sesi menjadi `berlangsung`):**
```json
{
  "sesiId": 5,
  "template": "speed_clash",
  "totalSoal": 10
}
```

---

### `question:show` (Server → Semua)
> **Penting:** Field `isKunci` dan `pembahasan` **tidak pernah ada** di payload ini.
```json
{
  "soalId": 101,
  "nomor": 1,
  "totalSoal": 10,
  "tipe": "pilihan_ganda",
  "teks": "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
  "bloom": "C3",
  "durasiDetik": 30,
  "opsi": [
    { "id": 401, "huruf": "A", "teks": "100" },
    { "id": 402, "huruf": "B", "teks": "110" },
    { "id": 403, "huruf": "C", "teks": "120" },
    { "id": 404, "huruf": "D", "teks": "90" }
  ]
}
```

---

### `answer:submit` (HP → Server)
Siswa mengirim salah satu dari `opsiId`, `opsi` (huruf `A`–`D`), atau `isian` (untuk tipe isian), beserta `waktuMs`.
```json
{
  "soalId": 101,
  "opsiId": 402,
  "waktuMs": 4200
}
```
*(Alternatif menggunakan huruf)*:
```json
{
  "soalId": 101,
  "opsi": "B",
  "waktuMs": 4200
}
```

---

### `answer:count` (Server → Smartboard)
Menampilkan indikator berapa banyak siswa yang sudah mengirim jawaban pada soal aktif.
```json
{
  "sudah": 8,
  "total": 12
}
```

---

### `answer:reveal`
- **Smartboard → Server:**
```json
{
  "soalId": 101
}
```
- **Server → Smartboard:**
```json
{
  "soalId": 101,
  "kunci": {
    "opsiId": 402,
    "huruf": "B",
    "teks": "110"
  },
  "pembahasan": "Sn = n/2 * (2a + (n-1)b) = 110."
}
```

---

### `answer:result` (Server → HP masing-masing siswa)
Dikirim secara personal ke setiap HP siswa setelah `answer:reveal`.
```json
{
  "soalId": 101,
  "benar": true,
  "poin": 930,
  "totalPoin": 1850,
  "kunci": {
    "opsiId": 402,
    "huruf": "B",
    "teks": "110"
  },
  "pembahasan": "Sn = n/2 * (2a + (n-1)b) = 110."
}
```

---

### `leaderboard:update` (Server → Semua)
Dikirim ke seluruh klien di room setelah `answer:reveal` (atau `sawah:pick`).
```json
[
  { "siswaId": 41, "nama": "Rara Anggraini", "tim": "A", "poin": 1850 },
  { "siswaId": 42, "nama": "Dimas Pratama", "tim": "B", "poin": 1520 }
]
```

---

### `sawah:pick` (HP kapten → Server)
Khusus sesi bertemplate `rebut_sawah`. Baris & kolom bernilai `1` sampai `5`.
```json
{
  "baris": 3,
  "kolom": 3
}
```

---

### `sawah:update` (Server → Semua)
Mengirim petak yang baru diambil, seluruh papan 25 petak, tim giliran berikutnya, dan skor tiap tim.
```json
{
  "petak": {
    "id": 13,
    "baris": 3,
    "kolom": 3,
    "nilai": 500,
    "timPemilik": "A"
  },
  "papan": [
    { "id": 1, "baris": 1, "kolom": 1, "nilai": 100, "timPemilik": null }
  ],
  "timGiliran": "B",
  "skorTim": {
    "A": 500,
    "B": 0,
    "C": 0,
    "D": 0
  }
}
```

---

### `question:next` (Smartboard → Server)
Memajukan indeks soal ke nomor berikutnya. Jika sudah soal terakhir, server otomatis memicu `game:end`.
```json
{}
```

---

### `game:end` (Server → Semua)
Mengakhiri sesi permainan (`sesi.status = 'selesai'`) dan menampilkan juara serta skor akhir.
```json
{
  "sesiId": 5,
  "juara": {
    "siswaId": 41,
    "nama": "Rara Anggraini",
    "tim": "A",
    "poin": 3250
  },
  "skorAkhir": [
    { "siswaId": 41, "nama": "Rara Anggraini", "tim": "A", "poin": 3250 },
    { "siswaId": 42, "nama": "Dimas Pratama", "tim": "B", "poin": 2700 }
  ],
  "skorTim": null
}
```
*(Pada mode `rebut_sawah`, `skorTim` berisi `{ "A": ..., "B": ..., "C": ..., "D": ... }`)*
