-- Seed data contoh untuk proyek DOLAN (GameEdu)
-- Minimal: 1 guru, 2 kelas, 3 kuis (+ soal & opsi), 20 siswa, serta contoh sesi & jawaban untuk laporan.

USE dolan;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE jawaban;
TRUNCATE TABLE latihan;
TRUNCATE TABLE petak_sawah;
TRUNCATE TABLE peserta_sesi;
TRUNCATE TABLE sesi;
TRUNCATE TABLE smartboard;
TRUNCATE TABLE opsi;
TRUNCATE TABLE soal;
TRUNCATE TABLE kuis;
TRUNCATE TABLE siswa;
TRUNCATE TABLE kelas;
TRUNCATE TABLE guru;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. GURU (password: Guru12345!)
INSERT INTO guru (id, nama, email, password_hash, mapel, sekolah) VALUES
(1, 'Guru DOLAN', 'guru@dolan.com', '$2b$10$kmu71/z6xj6fEY8hzcSAqOopWqAu3IualnG70p3lCDbcqUdK49jPS', 'Matematika', 'SMA Negeri 1 Nusantara');

-- 2. KELAS (2 kelas)
INSERT INTO kelas (id, guru_id, nama, tahun_ajaran, kode_gabung) VALUES
(1, 1, 'XI IPA 1', '2026/2027', 'KLS-7Q1'),
(2, 1, 'XI IPA 2', '2026/2027', 'KLS-7Q2');

-- 3. SISWA (20 siswa: 10 di XI IPA 1, 10 di XI IPA 2)
INSERT INTO siswa (id, kelas_id, nama, nis, tim_default) VALUES
(1, 1, 'Aditya Pratama', '20261001', 'A'),
(2, 1, 'Bella Kusuma', '20261002', 'B'),
(3, 1, 'Cahya Ramadhan', '20261003', 'C'),
(4, 1, 'Dina Maharani', '20261004', 'D'),
(5, 1, 'Eko Saputra', '20261005', 'A'),
(6, 1, 'Fitri Handayani', '20261006', 'B'),
(7, 1, 'Gilang Permana', '20261007', 'C'),
(8, 1, 'Hana Lestari', '20261008', 'D'),
(9, 1, 'Ilham Wijaya', '20261009', 'A'),
(10, 1, 'Jihan Azzahra', '20261010', 'B'),
(11, 2, 'Bagas Pratama', '20262001', 'A'),
(12, 2, 'Intan Permata', '20262002', 'B'),
(13, 2, 'Fajar Ramadhan', '20262003', 'C'),
(14, 2, 'Rizky Maulana', '20262004', 'D'),
(15, 2, 'Rara Anggraini', '20262005', 'A'),
(16, 2, 'Nabila Putri', '20262006', 'B'),
(17, 2, 'Oka Mahendra', '20262007', 'C'),
(18, 2, 'Putri Salsabila', '20262008', 'D'),
(19, 2, 'Qori Hidayat', '20262009', 'A'),
(20, 2, 'Salsa Oktaviani', '20262010', 'B');

-- 4. KUIS (3 kuis)
INSERT INTO kuis (id, guru_id, judul, mapel, bab, kelas_sasaran, status) VALUES
(1, 1, 'Bab 3 · Barisan dan Deret', 'Matematika', 'Barisan dan Deret', 'Kelas XI', 'siap'),
(2, 1, 'Bab 2 · Fungsi dan Invers', 'Matematika', 'Fungsi', 'Kelas XI', 'siap'),
(3, 1, 'Bab 1 · Eksponen dan Logaritma', 'Matematika', 'Eksponen', 'Kelas X', 'draf');

-- 5. SOAL (9 soal tersebar di 3 kuis dan level Bloom C1-C6)
INSERT INTO soal (id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan) VALUES
(1, 1, 'pilihan_ganda', 'Suku ke-5 dari barisan aritmetika 3, 7, 11, 15, ... adalah?', 'C1', 'mudah', 30, 'Beda b = 4, sehingga U5 = 3 + 4(4) = 19.'),
(2, 1, 'pilihan_ganda', 'Rumus suku ke-n barisan geometri dengan suku pertama a dan rasio r adalah?', 'C2', 'mudah', 30, 'Rumus umum suku ke-n barisan geometri adalah Un = a * r^(n-1).'),
(3, 1, 'pilihan_ganda', 'Jumlah 10 suku pertama dari deret aritmetika 2 + 4 + 6 + ... adalah?', 'C3', 'sedang', 45, 'S10 = 10/2 * (2*2 + 9*2) = 5 * 22 = 110.'),
(4, 1, 'pilihan_ganda', 'Tabungan naik Rp5.000 per minggu dari saldo awal Rp20.000. Pada minggu keberapa tabungan tepat mencapai Rp100.000?', 'C4', 'sulit', 60, '20.000 + 5.000n = 100.000 => 5.000n = 80.000 => minggu ke-16.'),
(5, 1, 'pilihan_ganda', 'Manakah model pertumbuhan yang paling tepat untuk pembelahan bakteri tiap jam?', 'C5', 'sulit', 45, 'Pembelahan sel menggandakan jumlah tiap periode sehingga mengikuti deret geometri.'),
(6, 2, 'pilihan_ganda', 'Jika f(x) = 2x + 3, nilai f(4) adalah?', 'C1', 'mudah', 25, 'f(4) = 2(4) + 3 = 11.'),
(7, 2, 'pilihan_ganda', 'Invers dari fungsi f(x) = 3x - 6 adalah?', 'C3', 'sedang', 40, 'y = 3x - 6 => x = (y + 6)/3.'),
(8, 3, 'pilihan_ganda', 'Nilai dari 2^5 adalah?', 'C1', 'mudah', 20, '2^5 = 32.'),
(9, 3, 'pilihan_ganda', 'Jika 2^x = 64, maka nilai x adalah?', 'C2', 'mudah', 30, '64 = 2^6, sehingga x = 6.');

-- 6. OPSI (4 opsi per soal, tepat satu is_kunci = TRUE)
INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES
-- Soal 1
(1, 'A', '17', FALSE),
(1, 'B', '19', TRUE),
(1, 'C', '21', FALSE),
(1, 'D', '23', FALSE),
-- Soal 2
(2, 'A', 'Un = a + (n - 1)r', FALSE),
(2, 'B', 'Un = a * r^n', FALSE),
(2, 'C', 'Un = a * r^(n - 1)', TRUE),
(2, 'D', 'Un = a / r^(n - 1)', FALSE),
-- Soal 3
(3, 'A', '100', FALSE),
(3, 'B', '110', TRUE),
(3, 'C', '120', FALSE),
(3, 'D', '90', FALSE),
-- Soal 4
(4, 'A', 'Minggu ke-15', FALSE),
(4, 'B', 'Minggu ke-16', TRUE),
(4, 'C', 'Minggu ke-18', FALSE),
(4, 'D', 'Minggu ke-20', FALSE),
-- Soal 5
(5, 'A', 'Deret aritmetika', FALSE),
(5, 'B', 'Deret geometri', TRUE),
(5, 'C', 'Fungsi linear', FALSE),
(5, 'D', 'Fungsi konstan', FALSE),
-- Soal 6
(6, 'A', '9', FALSE),
(6, 'B', '10', FALSE),
(6, 'C', '11', TRUE),
(6, 'D', '14', FALSE),
-- Soal 7
(7, 'A', '(x + 6) / 3', TRUE),
(7, 'B', '(x - 6) / 3', FALSE),
(7, 'C', '3x + 6', FALSE),
(7, 'D', '(x + 3) / 6', FALSE),
-- Soal 8
(8, 'A', '16', FALSE),
(8, 'B', '24', FALSE),
(8, 'C', '32', TRUE),
(8, 'D', '64', FALSE),
-- Soal 9
(9, 'A', '4', FALSE),
(9, 'B', '5', FALSE),
(9, 'C', '6', TRUE),
(9, 'D', '7', FALSE);

-- 7. SESI GAME
INSERT INTO sesi (id, guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal, mulai_at, selesai_at) VALUES
(1, 1, 1, 2, 'Pemanasan Barisan & Deret', 'speed_clash', 'arena', '482913', 'selesai', '2026-11-10 08:00:00', '2026-11-10 08:05:00', '2026-11-10 08:30:00'),
(2, 1, 1, 2, 'Rebut Sawah Bab 3', 'rebut_sawah', 'arena', '731904', 'terjadwal', '2026-12-15 09:00:00', NULL, NULL),
(3, 1, 2, 1, 'Latihan Fungsi XI IPA 1', 'speed_clash', 'latihan', '559201', 'draf', NULL, NULL, NULL);

-- 8. PESERTA SESI (contoh untuk sesi 1)
INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin, tereliminasi) VALUES
(1, 11, 'A', 320, FALSE),
(1, 13, 'C', 450, FALSE),
(1, 14, 'D', 410, FALSE),
(1, 15, 'A', 580, FALSE),
(1, 16, 'B', 520, FALSE);

-- 9. JAWABAN (contoh untuk laporan Bloom kelas 2)
INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, benar, waktu_ms, yakin) VALUES
(11, 1, 2, 1, NULL, TRUE, 4200, 'yakin'),
(11, 2, 7, 1, NULL, TRUE, 5100, 'cukup'),
(11, 3, 10, 1, NULL, FALSE, 1800, 'yakin'),
(11, 4, 16, 1, NULL, FALSE, 1900, 'yakin'),
(11, 5, 17, 1, NULL, FALSE, 6200, 'ragu'),
(13, 1, 2, 1, NULL, TRUE, 3800, 'yakin'),
(13, 2, 7, 1, NULL, TRUE, 4900, 'yakin'),
(13, 3, 11, 1, NULL, TRUE, 9500, 'cukup'),
(13, 4, 16, 1, NULL, FALSE, 12000, 'yakin'),
(13, 5, 18, 1, NULL, TRUE, 11000, 'cukup'),
(14, 1, 2, 1, NULL, TRUE, 3400, 'yakin'),
(14, 2, 7, 1, NULL, TRUE, 4000, 'yakin'),
(14, 3, 11, 1, NULL, TRUE, 8000, 'yakin'),
(14, 4, 13, 1, NULL, FALSE, 14000, 'ragu'),
(14, 5, 17, 1, NULL, FALSE, 13000, 'yakin'),
(15, 1, 2, 1, NULL, TRUE, 2900, 'yakin'),
(15, 2, 7, 1, NULL, TRUE, 3500, 'yakin'),
(15, 3, 11, 1, NULL, TRUE, 7200, 'yakin'),
(15, 4, 14, 1, NULL, TRUE, 15400, 'cukup'),
(15, 5, 18, 1, NULL, TRUE, 9800, 'yakin'),
(16, 1, 2, 1, NULL, TRUE, 3100, 'yakin'),
(16, 2, 7, 1, NULL, TRUE, 4400, 'yakin'),
(16, 3, 11, 1, NULL, TRUE, 8400, 'cukup'),
(16, 4, 16, 1, NULL, FALSE, 11200, 'yakin'),
(16, 5, 18, 1, NULL, TRUE, 10500, 'cukup');

-- 10. SMARTBOARD
INSERT INTO smartboard (id, guru_id, nama, kode_pairing, terakhir_aktif) VALUES
(1, 1, 'Smartboard Lab Komputer 1', 'SB-2026-A1', NOW());
