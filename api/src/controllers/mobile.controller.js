const jwt = require("jsonwebtoken");
const db = require("../config/db");
const Latihan = require("../models/latihan.model");

// Warna & nama resmi tim A-D (konsisten dengan frontend web/src/theme/tokens.js & docs/API.md)
const TIM_INFO = {
    A: { kode: "A", nama: "Komering", bg: "#A5B4FC", fg: "#1E1B4B" },
    B: { kode: "B", nama: "Ogan", bg: "#FDBA74", fg: "#431407" },
    C: { kode: "C", nama: "Lematang", bg: "#5EEAD4", fg: "#042F2E" },
    D: { kode: "D", nama: "Musi", bg: "#F9A8D4", fg: "#500724" }
};

/**
 * POST /api/mobile/masuk
 * Login siswa menggunakan kodeKelas (kelas.kode_gabung) + nis (tanpa password).
 */
async function masukSiswa(req, res) {
    try {
        const kodeKelas = typeof req.body?.kodeKelas === "string" ? req.body.kodeKelas.trim() : "";
        const nis = typeof req.body?.nis === "string" ? req.body.nis.trim() : "";

        if (!kodeKelas || !nis) {
            return res.status(400).json({
                data: null,
                pesan: "Kode kelas dan NIS wajib diisi."
            });
        }

        const [rows] = await db.query(
            `SELECT
                s.id,
                s.kelas_id AS kelasId,
                s.nama,
                s.nis,
                s.tim_default AS tim,
                k.nama AS namaKelas
             FROM siswa s
             INNER JOIN kelas k ON k.id = s.kelas_id
             WHERE k.kode_gabung = ? AND s.nis = ?
             LIMIT 1`,
            [kodeKelas, nis]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                data: null,
                pesan: "Kode kelas atau NIS tidak ditemukan"
            });
        }

        const siswa = rows[0];

        await db.query("UPDATE siswa SET login_terakhir = NOW() WHERE id = ?", [siswa.id]);

        const token = jwt.sign(
            {
                id: siswa.id,
                kelasId: siswa.kelasId,
                nama: siswa.nama,
                tim: siswa.tim,
                role: "siswa"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            data: {
                token,
                siswa: {
                    id: siswa.id,
                    nama: siswa.nama,
                    kelas: siswa.namaKelas,
                    tim: siswa.tim
                }
            },
            pesan: "Berhasil masuk"
        });
    } catch (error) {
        console.error("Error masukSiswa:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * GET /api/mobile/beranda
 * Mengambil sesi berlangsung di kelas siswa, statistik ringkas, dan latihan terakhir.
 */
async function getBeranda(req, res) {
    try {
        const { id: siswaId, kelasId } = req.siswa;

        const [siswaRows] = await db.query(
            `SELECT s.id, s.nama, s.nis, s.kelas_id AS kelasId, s.tim_default AS tim, k.nama AS kelas
             FROM siswa s
             INNER JOIN kelas k ON k.id = s.kelas_id
             WHERE s.id = ?
             LIMIT 1`,
            [siswaId]
        );

        if (siswaRows.length === 0) {
            return res.status(404).json({
                data: null,
                pesan: "Data siswa tidak ditemukan."
            });
        }

        const siswa = siswaRows[0];

        const [sesiRows] = await db.query(
            `SELECT
                se.id,
                se.nama,
                se.template,
                se.mode,
                se.kode_room AS kodeRoom,
                se.status,
                se.mulai_at AS mulaiAt,
                k.id AS kuisId,
                k.judul AS kuisJudul,
                k.mapel
             FROM sesi se
             INNER JOIN kuis k ON k.id = se.kuis_id
             WHERE se.kelas_id = ? AND se.status = 'berlangsung'
             ORDER BY se.mulai_at DESC, se.id DESC`,
            [kelasId]
        );

        const [[latihanStats]] = await db.query(
            `SELECT
                COUNT(*) AS totalLatihan,
                COALESCE(ROUND(AVG(skor)), 0) AS rataRataSkor
             FROM latihan
             WHERE siswa_id = ? AND selesai_at IS NOT NULL`,
            [siswaId]
        );

        const [[sesiStats]] = await db.query(
            `SELECT
                COUNT(*) AS totalSesiDiikuti,
                COALESCE(SUM(poin), 0) AS totalPoinSesi
             FROM peserta_sesi
             WHERE siswa_id = ?`,
            [siswaId]
        );

        const [[jawabanStats]] = await db.query(
            `SELECT
                COUNT(*) AS totalJawaban,
                COALESCE(ROUND(AVG(benar) * 100), 0) AS akurasiPersen
             FROM jawaban
             WHERE siswa_id = ?`,
            [siswaId]
        );

        const [latihanTerakhirRows] = await db.query(
            `SELECT
                l.id,
                l.kuis_id AS kuisId,
                k.judul AS judulKuis,
                k.mapel,
                l.skor,
                l.mulai_at AS mulaiAt,
                l.selesai_at AS selesaiAt
             FROM latihan l
             INNER JOIN kuis k ON k.id = l.kuis_id
             WHERE l.siswa_id = ?
             ORDER BY l.mulai_at DESC, l.id DESC
             LIMIT 1`,
            [siswaId]
        );

        return res.status(200).json({
            data: {
                siswa: {
                    id: siswa.id,
                    nama: siswa.nama,
                    nis: siswa.nis,
                    kelasId: siswa.kelasId,
                    kelas: siswa.kelas,
                    tim: siswa.tim,
                    timInfo: TIM_INFO[siswa.tim] || TIM_INFO.A
                },
                sesiBerlangsung: sesiRows,
                statistik: {
                    totalLatihan: Number(latihanStats.totalLatihan) || 0,
                    rataRataSkor: Number(latihanStats.rataRataSkor) || 0,
                    totalSesiDiikuti: Number(sesiStats.totalSesiDiikuti) || 0,
                    totalPoinSesi: Number(sesiStats.totalPoinSesi) || 0,
                    totalJawaban: Number(jawabanStats.totalJawaban) || 0,
                    akurasiPersen: Number(jawabanStats.akurasiPersen) || 0
                },
                latihanTerakhir: latihanTerakhirRows[0] || null
            },
            pesan: "Data beranda berhasil diambil."
        });
    } catch (error) {
        console.error("Error getBeranda:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * POST /api/mobile/sesi/gabung
 * Bergabung ke sesi permainan menggunakan kodeRoom.
 */
async function gabungSesi(req, res) {
    try {
        const kodeRoom = typeof req.body?.kodeRoom === "string" ? req.body.kodeRoom.trim() : "";

        if (!kodeRoom) {
            return res.status(400).json({
                data: null,
                pesan: "Kode room wajib diisi."
            });
        }

        const [sesiRows] = await db.query(
            `SELECT
                se.id,
                se.kelas_id AS kelasId,
                se.kuis_id AS kuisId,
                se.nama,
                se.template,
                se.mode,
                se.kode_room AS kodeRoom,
                se.status,
                k.judul AS kuisJudul
             FROM sesi se
             INNER JOIN kuis k ON k.id = se.kuis_id
             WHERE se.kode_room = ?
             LIMIT 1`,
            [kodeRoom]
        );

        if (sesiRows.length === 0) {
            return res.status(404).json({
                data: null,
                pesan: "Kode room tidak ditemukan."
            });
        }

        const sesi = sesiRows[0];

        if (sesi.kelasId !== req.siswa.kelasId) {
            return res.status(403).json({
                data: null,
                pesan: "Anda tidak terdaftar di kelas untuk sesi ini."
            });
        }

        if (sesi.status === "selesai") {
            return res.status(400).json({
                data: null,
                pesan: "Sesi permainan sudah selesai."
            });
        }

        if (sesi.status === "draf") {
            return res.status(400).json({
                data: null,
                pesan: "Sesi permainan belum dibuka."
            });
        }

        const [existingRows] = await db.query(
            `SELECT id, sesi_id AS sesiId, siswa_id AS siswaId, tim, poin, tereliminasi
             FROM peserta_sesi
             WHERE sesi_id = ? AND siswa_id = ?
             LIMIT 1`,
            [sesi.id, req.siswa.id]
        );

        let peserta;
        if (existingRows.length > 0) {
            peserta = existingRows[0];
        } else {
            const [siswaRows] = await db.query(
                `SELECT tim_default AS tim FROM siswa WHERE id = ? LIMIT 1`,
                [req.siswa.id]
            );
            const tim = siswaRows[0]?.tim || req.siswa.tim || "A";

            const [insertResult] = await db.query(
                `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin, tereliminasi)
                 VALUES (?, ?, ?, 0, FALSE)`,
                [sesi.id, req.siswa.id, tim]
            );

            peserta = {
                id: insertResult.insertId,
                sesiId: sesi.id,
                siswaId: req.siswa.id,
                tim,
                poin: 0,
                tereliminasi: false
            };
        }

        return res.status(200).json({
            data: {
                sesi: {
                    id: sesi.id,
                    nama: sesi.nama,
                    template: sesi.template,
                    mode: sesi.mode,
                    kodeRoom: sesi.kodeRoom,
                    status: sesi.status,
                    kuisId: sesi.kuisId,
                    kuisJudul: sesi.kuisJudul
                },
                peserta: {
                    id: peserta.id,
                    sesiId: peserta.sesiId,
                    siswaId: peserta.siswaId,
                    tim: peserta.tim,
                    timInfo: TIM_INFO[peserta.tim] || TIM_INFO.A,
                    poin: Number(peserta.poin) || 0,
                    tereliminasi: Boolean(peserta.tereliminasi)
                }
            },
            pesan: "Berhasil bergabung ke sesi."
        });
    } catch (error) {
        console.error("Error gabungSesi:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * GET /api/mobile/latihan
 * Mengambil daftar kuis berstatus 'siap' untuk kelas siswa.
 */
async function getDaftarLatihan(req, res) {
    try {
        const daftarKuis = await Latihan.findDaftarKuisSiapByKelas(
            req.siswa.id,
            req.siswa.kelasId
        );

        return res.status(200).json({
            data: daftarKuis,
            pesan: "Daftar latihan berhasil diambil."
        });
    } catch (error) {
        console.error("Error getDaftarLatihan:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * POST /api/mobile/latihan/:kuisId/mulai
 * Memulai satu percobaan latihan mandiri dan mengembalikan soal tanpa kunci jawaban.
 */
async function mulaiLatihan(req, res) {
    try {
        const kuisId = Number(req.params.kuisId);
        if (!Number.isInteger(kuisId) || kuisId <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "ID kuis tidak valid."
            });
        }

        const kuis = await Latihan.findKuisById(kuisId);
        if (!kuis) {
            return res.status(404).json({
                data: null,
                pesan: "Kuis tidak ditemukan."
            });
        }

        const [kelasRows] = await db.query(
            `SELECT guru_id AS guruId FROM kelas WHERE id = ? LIMIT 1`,
            [req.siswa.kelasId]
        );
        if (kelasRows.length === 0 || kelasRows[0].guruId !== kuis.guruId) {
            return res.status(403).json({
                data: null,
                pesan: "Kuis ini tidak tersedia untuk kelas Anda."
            });
        }

        if (kuis.status !== "siap") {
            return res.status(400).json({
                data: null,
                pesan: "Kuis belum siap untuk dikerjakan."
            });
        }

        const daftarSoal = await Latihan.findSoalDenganOpsiByKuisId(kuisId, {
            includeKunci: false
        });
        if (daftarSoal.length === 0) {
            return res.status(400).json({
                data: null,
                pesan: "Kuis belum memiliki soal."
            });
        }

        const latihan = await Latihan.createLatihan(req.siswa.id, kuisId);

        return res.status(201).json({
            data: {
                latihanId: latihan.id,
                kuis: {
                    id: kuis.id,
                    judul: kuis.judul,
                    mapel: kuis.mapel,
                    bab: kuis.bab
                },
                mulaiAt: latihan.mulaiAt,
                totalSoal: daftarSoal.length,
                daftarSoal
            },
            pesan: "Latihan dimulai."
        });
    } catch (error) {
        console.error("Error mulaiLatihan:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * POST /api/mobile/latihan/percobaan/:id/jawab
 * Menyimpan jawaban siswa beserta tingkat keyakinan ('ragu' | 'cukup' | 'yakin').
 */
async function jawabLatihan(req, res) {
    try {
        const latihanId = Number(req.params.id);
        if (!Number.isInteger(latihanId) || latihanId <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "ID percobaan latihan tidak valid."
            });
        }

        const { soalId, opsiId, isian, waktuMs, yakin } = req.body || {};
        const numericSoalId = Number(soalId);

        if (!Number.isInteger(numericSoalId) || numericSoalId <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "soalId wajib diisi dengan benar."
            });
        }

        if (!["ragu", "cukup", "yakin"].includes(yakin)) {
            return res.status(400).json({
                data: null,
                pesan: "Tingkat keyakinan (yakin) harus bernilai ragu, cukup, atau yakin."
            });
        }

        const latihan = await Latihan.findLatihanById(latihanId);
        if (!latihan) {
            return res.status(404).json({
                data: null,
                pesan: "Percobaan latihan tidak ditemukan."
            });
        }

        if (latihan.siswaId !== req.siswa.id) {
            return res.status(403).json({
                data: null,
                pesan: "Anda tidak memiliki akses ke percobaan latihan ini."
            });
        }

        if (latihan.selesaiAt !== null) {
            return res.status(400).json({
                data: null,
                pesan: "Percobaan latihan ini sudah selesai."
            });
        }

        const soal = await Latihan.findSoalDalamKuis(numericSoalId, latihan.kuisId);
        if (!soal) {
            return res.status(404).json({
                data: null,
                pesan: "Soal tidak ditemukan dalam kuis latihan ini."
            });
        }

        const sudahDijawab = await Latihan.findJawabanByLatihanAndSoal(latihanId, numericSoalId);
        if (sudahDijawab) {
            return res.status(400).json({
                data: null,
                pesan: "Soal ini sudah dijawab pada percobaan ini."
            });
        }

        const opsiList = await Latihan.findOpsiBySoalId(numericSoalId);
        let benar = false;
        let opsiIdToSave = null;
        let isianToSave = null;

        if (soal.tipe === "isian") {
            const teksIsian = typeof isian === "string" ? isian.trim() : "";
            if (!teksIsian) {
                return res.status(400).json({
                    data: null,
                    pesan: "Jawaban isian wajib diisi."
                });
            }
            isianToSave = teksIsian;
            const kunciOpsi = opsiList.filter((o) => Boolean(o.isKunci));
            benar = kunciOpsi.some(
                (o) => o.teks.trim().toLowerCase() === teksIsian.toLowerCase()
            );
        } else {
            const numericOpsiId = Number(opsiId);
            if (!Number.isInteger(numericOpsiId) || numericOpsiId <= 0) {
                return res.status(400).json({
                    data: null,
                    pesan: "opsiId wajib diisi untuk soal pilihan."
                });
            }
            const dipilih = opsiList.find((o) => o.id === numericOpsiId);
            if (!dipilih) {
                return res.status(400).json({
                    data: null,
                    pesan: "Opsi jawaban tidak valid untuk soal ini."
                });
            }
            opsiIdToSave = dipilih.id;
            benar = Boolean(dipilih.isKunci);
        }

        const waktuValid =
            waktuMs !== undefined && waktuMs !== null && Number.isFinite(Number(waktuMs))
                ? Math.max(0, Math.round(Number(waktuMs)))
                : null;

        const jawabanId = await Latihan.createJawabanLatihan({
            siswaId: req.siswa.id,
            soalId: numericSoalId,
            opsiId: opsiIdToSave,
            latihanId,
            isian: isianToSave,
            benar,
            waktuMs: waktuValid,
            yakin
        });

        const progres = await Latihan.getProgressLatihan(latihanId, latihan.kuisId);
        const skorSementara =
            progres.totalSoal > 0
                ? Math.round((progres.jumlahBenar / progres.totalSoal) * 100)
                : 0;
        const selesai = progres.totalSoal > 0 && progres.terjawab >= progres.totalSoal;

        await Latihan.updateSkorLatihan(latihanId, skorSementara, selesai);

        const kunciOpsi = opsiList.find((o) => Boolean(o.isKunci)) || null;

        return res.status(200).json({
            data: {
                jawabanId,
                soalId: numericSoalId,
                benar,
                yakin,
                kunci: kunciOpsi
                    ? { opsiId: kunciOpsi.id, huruf: kunciOpsi.huruf, teks: kunciOpsi.teks }
                    : null,
                pembahasan: soal.pembahasan || null,
                selesai,
                skorSementara,
                progres: {
                    terjawab: progres.terjawab,
                    totalSoal: progres.totalSoal
                }
            },
            pesan: "Jawaban tersimpan."
        });
    } catch (error) {
        console.error("Error jawabLatihan:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * GET /api/mobile/latihan/percobaan/:id/hasil
 * Mengambil nilai akhir, akurasi per level Bloom, dan nomor soal yang salah.
 */
async function getHasilLatihan(req, res) {
    try {
        const latihanId = Number(req.params.id);
        if (!Number.isInteger(latihanId) || latihanId <= 0) {
            return res.status(400).json({
                data: null,
                pesan: "ID percobaan latihan tidak valid."
            });
        }

        const latihan = await Latihan.findLatihanById(latihanId);
        if (!latihan) {
            return res.status(404).json({
                data: null,
                pesan: "Percobaan latihan tidak ditemukan."
            });
        }

        if (latihan.siswaId !== req.siswa.id) {
            return res.status(403).json({
                data: null,
                pesan: "Anda tidak memiliki akses ke hasil latihan ini."
            });
        }

        const hasil = await Latihan.getHasilLatihan(latihan);

        return res.status(200).json({
            data: hasil,
            pesan: "Hasil latihan berhasil diambil."
        });
    } catch (error) {
        console.error("Error getHasilLatihan:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

/**
 * GET /api/mobile/peringkat?periode=minggu
 * Mengambil peringkat siswa dan tim A-D di kelas siswa berdasarkan periode ('minggu' | 'bulan' | 'semua').
 */
async function getPeringkat(req, res) {
    try {
        const periode = (req.query.periode || "minggu").toString().toLowerCase();
        if (!["minggu", "bulan", "semua"].includes(periode)) {
            return res.status(400).json({
                data: null,
                pesan: "Parameter periode harus bernilai minggu, bulan, atau semua."
            });
        }

        let dateFilter = "";
        if (periode === "minggu") {
            dateFilter = "AND COALESCE(se.mulai_at, se.jadwal) >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
        } else if (periode === "bulan") {
            dateFilter = "AND COALESCE(se.mulai_at, se.jadwal) >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
        }

        const [siswaRows] = await db.query(
            `SELECT
                sw.id AS siswaId,
                sw.nama,
                sw.tim_default AS tim,
                COALESCE(SUM(CASE WHEN se.id IS NOT NULL THEN ps.poin ELSE 0 END), 0) AS totalPoin,
                COUNT(DISTINCT se.id) AS jumlahSesi
             FROM siswa sw
             LEFT JOIN peserta_sesi ps ON ps.siswa_id = sw.id
             LEFT JOIN sesi se ON se.id = ps.sesi_id AND se.kelas_id = sw.kelas_id ${dateFilter}
             WHERE sw.kelas_id = ?
             GROUP BY sw.id, sw.nama, sw.tim_default
             ORDER BY totalPoin DESC, sw.nama ASC`,
            [req.siswa.kelasId]
        );

        const peringkatSiswa = siswaRows.map((row, index) => ({
            peringkat: index + 1,
            siswaId: row.siswaId,
            nama: row.nama,
            tim: row.tim,
            timInfo: TIM_INFO[row.tim] || TIM_INFO.A,
            totalPoin: Number(row.totalPoin) || 0,
            jumlahSesi: Number(row.jumlahSesi) || 0,
            isSaya: row.siswaId === req.siswa.id
        }));

        const timMap = new Map(
            ["A", "B", "C", "D"].map((kode) => [
                kode,
                {
                    tim: kode,
                    ...TIM_INFO[kode],
                    totalPoin: 0,
                    jumlahAnggota: 0
                }
            ])
        );

        for (const s of peringkatSiswa) {
            const entry = timMap.get(s.tim);
            if (entry) {
                entry.totalPoin += s.totalPoin;
                entry.jumlahAnggota += 1;
            }
        }

        const peringkatTim = Array.from(timMap.values())
            .sort((a, b) => b.totalPoin - a.totalPoin || a.tim.localeCompare(b.tim))
            .map((t, index) => ({
                peringkat: index + 1,
                ...t
            }));

        return res.status(200).json({
            data: {
                periode,
                peringkatSiswa,
                peringkatTim
            },
            pesan: "Data peringkat berhasil diambil."
        });
    } catch (error) {
        console.error("Error getPeringkat:", error);
        return res.status(500).json({
            data: null,
            pesan: "Terjadi kesalahan pada server."
        });
    }
}

module.exports = {
    TIM_INFO,
    masukSiswa,
    getBeranda,
    gabungSesi,
    getDaftarLatihan,
    mulaiLatihan,
    jawabLatihan,
    getHasilLatihan,
    getPeringkat
};
