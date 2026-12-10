const db = require("../config/db");

/**
 * Ambil daftar kuis berstatus 'siap' yang tersedia untuk kelas siswa.
 */
async function findDaftarKuisSiapByKelas(siswaId, kelasId) {
    const [rows] = await db.query(
        `SELECT
            k.id,
            k.judul,
            k.mapel,
            k.bab,
            k.kelas_sasaran AS kelasSasaran,
            k.status,
            COUNT(DISTINCT s.id) AS jumlahSoal,
            MAX(l.skor) AS skorTerbaik,
            COUNT(DISTINCT l.id) AS jumlahPercobaan,
            MAX(l.selesai_at) AS terakhirSelesaiAt
        FROM kuis k
        INNER JOIN kelas kl ON kl.guru_id = k.guru_id AND kl.id = ?
        LEFT JOIN soal s ON s.kuis_id = k.id
        LEFT JOIN latihan l ON l.kuis_id = k.id AND l.siswa_id = ?
        WHERE k.status = 'siap'
        GROUP BY k.id, k.judul, k.mapel, k.bab, k.kelas_sasaran, k.status
        HAVING jumlahSoal > 0
        ORDER BY k.id DESC`,
        [kelasId, siswaId]
    );

    return rows.map((row) => ({
        id: row.id,
        judul: row.judul,
        mapel: row.mapel,
        bab: row.bab,
        kelasSasaran: row.kelasSasaran,
        status: row.status,
        jumlahSoal: Number(row.jumlahSoal) || 0,
        skorTerbaik: row.skorTerbaik !== null ? Number(row.skorTerbaik) : null,
        jumlahPercobaan: Number(row.jumlahPercobaan) || 0,
        terakhirSelesaiAt: row.terakhirSelesaiAt || null
    }));
}

/**
 * Ambil detail kuis berdasarkan ID.
 */
async function findKuisById(kuisId) {
    const [rows] = await db.query(
        `SELECT id, guru_id AS guruId, judul, mapel, bab, kelas_sasaran AS kelasSasaran, status
         FROM kuis
         WHERE id = ?`,
        [kuisId]
    );
    return rows[0] || null;
}

/**
 * Ambil daftar soal dan opsinya untuk sebuah kuis.
 * Kunci jawaban & pembahasan hanya disertakan jika `includeKunci = true`.
 */
async function findSoalDenganOpsiByKuisId(kuisId, { includeKunci = false } = {}) {
    const [soalRows] = await db.query(
        `SELECT id, kuis_id AS kuisId, tipe, teks, bloom, kesulitan, durasi_detik AS durasiDetik, pembahasan
         FROM soal
         WHERE kuis_id = ?
         ORDER BY id ASC`,
        [kuisId]
    );

    if (soalRows.length === 0) {
        return [];
    }

    const soalIds = soalRows.map((s) => s.id);
    const [opsiRows] = await db.query(
        `SELECT id, soal_id AS soalId, huruf, teks, is_kunci AS isKunci
         FROM opsi
         WHERE soal_id IN (?)
         ORDER BY soal_id ASC, huruf ASC`,
        [soalIds]
    );

    const opsiBySoal = new Map();
    for (const opsi of opsiRows) {
        if (!opsiBySoal.has(opsi.soalId)) {
            opsiBySoal.set(opsi.soalId, []);
        }
        const item = {
            id: opsi.id,
            huruf: opsi.huruf,
            teks: opsi.teks
        };
        if (includeKunci) {
            item.isKunci = Boolean(opsi.isKunci);
        }
        opsiBySoal.get(opsi.soalId).push(item);
    }

    return soalRows.map((soal, index) => {
        const mapped = {
            id: soal.id,
            nomor: index + 1,
            tipe: soal.tipe,
            teks: soal.teks,
            bloom: soal.bloom,
            kesulitan: soal.kesulitan,
            durasiDetik: soal.durasiDetik,
            opsi: opsiBySoal.get(soal.id) || []
        };
        if (includeKunci) {
            mapped.pembahasan = soal.pembahasan;
        }
        return mapped;
    });
}

/**
 * Buat baris percobaan latihan baru.
 */
async function createLatihan(siswaId, kuisId) {
    const [result] = await db.query(
        `INSERT INTO latihan (siswa_id, kuis_id, skor, mulai_at)
         VALUES (?, ?, 0, NOW())`,
        [siswaId, kuisId]
    );

    const [rows] = await db.query(
        `SELECT id, siswa_id AS siswaId, kuis_id AS kuisId, skor, mulai_at AS mulaiAt, selesai_at AS selesaiAt
         FROM latihan
         WHERE id = ?`,
        [result.insertId]
    );

    return rows[0];
}

/**
 * Ambil data percobaan latihan beserta info kuisnya.
 */
async function findLatihanById(latihanId) {
    const [rows] = await db.query(
        `SELECT
            l.id,
            l.siswa_id AS siswaId,
            l.kuis_id AS kuisId,
            l.skor,
            l.mulai_at AS mulaiAt,
            l.selesai_at AS selesaiAt,
            k.judul AS judulKuis,
            k.mapel,
            k.bab
         FROM latihan l
         INNER JOIN kuis k ON k.id = l.kuis_id
         WHERE l.id = ?`,
        [latihanId]
    );
    return rows[0] || null;
}

/**
 * Ambil satu soal milik kuis tertentu.
 */
async function findSoalDalamKuis(soalId, kuisId) {
    const [rows] = await db.query(
        `SELECT id, kuis_id AS kuisId, tipe, teks, bloom, kesulitan, durasi_detik AS durasiDetik, pembahasan
         FROM soal
         WHERE id = ? AND kuis_id = ?`,
        [soalId, kuisId]
    );
    return rows[0] || null;
}

/**
 * Ambil semua opsi untuk sebuah soal.
 */
async function findOpsiBySoalId(soalId) {
    const [rows] = await db.query(
        `SELECT id, soal_id AS soalId, huruf, teks, is_kunci AS isKunci
         FROM opsi
         WHERE soal_id = ?
         ORDER BY huruf ASC`,
        [soalId]
    );
    return rows;
}

/**
 * Cek apakah soal sudah pernah dijawab pada percobaan latihan ini.
 */
async function findJawabanByLatihanAndSoal(latihanId, soalId) {
    const [rows] = await db.query(
        `SELECT id FROM jawaban WHERE latihan_id = ? AND soal_id = ?`,
        [latihanId, soalId]
    );
    return rows[0] || null;
}

/**
 * Simpan satu jawaban siswa untuk percobaan latihan mandiri.
 */
async function createJawabanLatihan({
    siswaId,
    soalId,
    opsiId,
    latihanId,
    isian,
    benar,
    waktuMs,
    yakin
}) {
    const [result] = await db.query(
        `INSERT INTO jawaban
            (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
         VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?)`,
        [
            siswaId,
            soalId,
            opsiId ?? null,
            latihanId,
            isian ?? null,
            benar ? 1 : 0,
            waktuMs ?? null,
            yakin
        ]
    );
    return result.insertId;
}

/**
 * Hitung progres jawaban saat ini pada sebuah percobaan latihan.
 */
async function getProgressLatihan(latihanId, kuisId) {
    const [[soalCount]] = await db.query(
        `SELECT COUNT(*) AS totalSoal FROM soal WHERE kuis_id = ?`,
        [kuisId]
    );
    const [[jawabanCount]] = await db.query(
        `SELECT
            COUNT(*) AS terjawab,
            COALESCE(SUM(CASE WHEN benar = 1 THEN 1 ELSE 0 END), 0) AS jumlahBenar
         FROM jawaban
         WHERE latihan_id = ?`,
        [latihanId]
    );

    const totalSoal = Number(soalCount.totalSoal) || 0;
    const terjawab = Number(jawabanCount.terjawab) || 0;
    const jumlahBenar = Number(jawabanCount.jumlahBenar) || 0;

    return { totalSoal, terjawab, jumlahBenar };
}

/**
 * Perbarui skor (dan status selesai jika semua soal terjawab) pada tabel latihan.
 */
async function updateSkorLatihan(latihanId, skor, selesai = false) {
    if (selesai) {
        await db.query(
            `UPDATE latihan SET skor = ?, selesai_at = COALESCE(selesai_at, NOW()) WHERE id = ?`,
            [skor, latihanId]
        );
    } else {
        await db.query(`UPDATE latihan SET skor = ? WHERE id = ?`, [skor, latihanId]);
    }
}

/**
 * Ambil rekap hasil latihan lengkap: nilai, akurasi per level Bloom, dan daftar nomor yang salah.
 */
async function getHasilLatihan(latihan) {
    const daftarSoal = await findSoalDenganOpsiByKuisId(latihan.kuisId, {
        includeKunci: true
    });

    const [jawabanRows] = await db.query(
        `SELECT
            j.id,
            j.soal_id AS soalId,
            j.opsi_id AS opsiId,
            j.isian,
            j.benar,
            j.waktu_ms AS waktuMs,
            j.yakin,
            o.huruf AS jawabanHuruf,
            o.teks AS jawabanTeks
         FROM jawaban j
         LEFT JOIN opsi o ON o.id = j.opsi_id
         WHERE j.latihan_id = ?`,
        [latihan.id]
    );

    const jawabanMap = new Map(jawabanRows.map((j) => [j.soalId, j]));

    const bloomStats = new Map();
    const nomorSalah = [];
    let jumlahBenar = 0;

    for (const soal of daftarSoal) {
        const jwb = jawabanMap.get(soal.id);
        const benar = jwb ? Boolean(jwb.benar) : false;
        if (benar) {
            jumlahBenar += 1;
        }

        if (!bloomStats.has(soal.bloom)) {
            bloomStats.set(soal.bloom, { bloom: soal.bloom, total: 0, benar: 0 });
        }
        const stat = bloomStats.get(soal.bloom);
        stat.total += 1;
        if (benar) {
            stat.benar += 1;
        }

        if (!benar) {
            const kunciOpsi = soal.opsi.find((o) => o.isKunci) || null;
            nomorSalah.push({
                nomor: soal.nomor,
                soalId: soal.id,
                teks: soal.teks,
                bloom: soal.bloom,
                jawabanSiswa: jwb
                    ? jwb.opsiId
                        ? { opsiId: jwb.opsiId, huruf: jwb.jawabanHuruf, teks: jwb.jawabanTeks }
                        : { isian: jwb.isian }
                    : null,
                kunciJawaban: kunciOpsi
                    ? { opsiId: kunciOpsi.id, huruf: kunciOpsi.huruf, teks: kunciOpsi.teks }
                    : null,
                pembahasan: soal.pembahasan || null,
                yakin: jwb ? jwb.yakin : null
            });
        }
    }

    const totalSoal = daftarSoal.length;
    const nilai = totalSoal > 0 ? Math.round((jumlahBenar / totalSoal) * 100) : 0;

    // Pastikan skor & waktu selesai tersimpan jika belum diset
    if (latihan.selesaiAt === null || Number(latihan.skor) !== nilai) {
        await updateSkorLatihan(latihan.id, nilai, true);
    }

    const akurasiBloom = Array.from(bloomStats.values())
        .sort((a, b) => a.bloom.localeCompare(b.bloom))
        .map((item) => ({
            bloom: item.bloom,
            total: item.total,
            benar: item.benar,
            persenBenar: item.total > 0 ? Math.round((item.benar / item.total) * 100) : 0
        }));

    return {
        latihan: {
            id: latihan.id,
            kuisId: latihan.kuisId,
            judulKuis: latihan.judulKuis,
            mapel: latihan.mapel,
            bab: latihan.bab,
            mulaiAt: latihan.mulaiAt,
            selesaiAt: latihan.selesaiAt || new Date()
        },
        nilai,
        totalSoal,
        jumlahTerjawab: jawabanRows.length,
        jumlahBenar,
        jumlahSalah: totalSoal - jumlahBenar,
        akurasiBloom,
        nomorSalah
    };
}

module.exports = {
    findDaftarKuisSiapByKelas,
    findKuisById,
    findSoalDenganOpsiByKuisId,
    createLatihan,
    findLatihanById,
    findSoalDalamKuis,
    findOpsiBySoalId,
    findJawabanByLatihanAndSoal,
    createJawabanLatihan,
    getProgressLatihan,
    updateSkorLatihan,
    getHasilLatihan
};
