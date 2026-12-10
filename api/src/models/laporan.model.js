const db = require("../config/db");

const buildFilterClauses = (kelasId, filters = {}) => {
    const conditions = ["sw.kelas_id = ?"];
    const params = [kelasId];

    if (filters.kuisId) {
        conditions.push("s.kuis_id = ?");
        params.push(filters.kuisId);
    }

    if (filters.sesiId) {
        conditions.push("j.sesi_id = ?");
        params.push(filters.sesiId);
    }

    return { whereClause: conditions.join(" AND "), params };
};

const getLaporanKelas = async (kelasId, filters = {}) => {
    const { whereClause, params } = buildFilterClauses(kelasId, filters);

    // 1. Akurasi per level Bloom (C1-C6)
    const [bloomRows] = await db.query(
        `SELECT s.bloom,
                ROUND(AVG(j.benar) * 100) AS persen_benar,
                SUM(CASE WHEN j.benar = 1 THEN 1 ELSE 0 END) AS jumlah_benar,
                COUNT(*) AS jumlah_jawaban
         FROM jawaban j
         INNER JOIN soal s ON s.id = j.soal_id
         INNER JOIN siswa sw ON sw.id = j.siswa_id
         WHERE ${whereClause}
         GROUP BY s.bloom
         ORDER BY s.bloom ASC`,
        params
    );

    const akurasiBloom = bloomRows.map((row) => ({
        bloom: row.bloom,
        persen_benar: Number(row.persen_benar) || 0,
        jumlah_benar: Number(row.jumlah_benar) || 0,
        jumlah_jawaban: Number(row.jumlah_jawaban) || 0
    }));

    // 2. Ringkasan KPI kelas
    const [[sesiStats]] = await db.query(
        `SELECT COUNT(*) AS total_sesi,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS sesi_selesai
         FROM sesi
         WHERE kelas_id = ?`,
        [kelasId]
    );

    const [[siswaStats]] = await db.query(
        "SELECT COUNT(*) AS total_siswa FROM siswa WHERE kelas_id = ?",
        [kelasId]
    );

    const [[jawabanStats]] = await db.query(
        `SELECT COUNT(DISTINCT j.siswa_id) AS siswa_aktif,
                COUNT(*) AS total_jawaban,
                ROUND(AVG(j.benar) * 100) AS rata_rata_akurasi,
                ROUND(AVG(CASE WHEN s.bloom IN ('C4','C5','C6') THEN j.benar END) * 100) AS akurasi_hots
         FROM jawaban j
         INNER JOIN soal s ON s.id = j.soal_id
         INNER JOIN siswa sw ON sw.id = j.siswa_id
         WHERE ${whereClause}`,
        params
    );

    const ringkasan = {
        total_sesi: Number(sesiStats.total_sesi) || 0,
        sesi_selesai: Number(sesiStats.sesi_selesai) || 0,
        total_siswa: Number(siswaStats.total_siswa) || 0,
        siswa_aktif: Number(jawabanStats.siswa_aktif) || 0,
        total_jawaban: Number(jawabanStats.total_jawaban) || 0,
        rata_rata_akurasi:
            jawabanStats.rata_rata_akurasi !== null ? Number(jawabanStats.rata_rata_akurasi) : 0,
        akurasi_hots:
            jawabanStats.akurasi_hots !== null ? Number(jawabanStats.akurasi_hots) : 0
    };

    // 3. Siswa perlu perhatian (akurasi < 60%, miskonsepsi yakin tapi salah, atau belum aktif)
    const joinConditions = ["j.siswa_id = sw.id"];
    const siswaParams = [];

    if (filters.sesiId) {
        joinConditions.push("j.sesi_id = ?");
        siswaParams.push(filters.sesiId);
    }

    let soalJoin = "LEFT JOIN soal s ON s.id = j.soal_id";
    if (filters.kuisId) {
        soalJoin = "LEFT JOIN soal s ON s.id = j.soal_id AND s.kuis_id = ?";
        siswaParams.unshift(filters.kuisId);
    }
    siswaParams.push(kelasId);

    // Note: filter kuis_id applied inside conditional aggregation when kuisId is specified
    const [siswaRows] = await db.query(
        `SELECT sw.id, sw.nama, sw.nis, sw.tim_default,
                COUNT(s.id) AS jumlah_jawaban,
                ROUND(AVG(CASE WHEN s.id IS NOT NULL THEN j.benar END) * 100) AS persen_benar,
                SUM(CASE WHEN s.id IS NOT NULL AND j.yakin = 'yakin' AND j.benar = 0 THEN 1 ELSE 0 END) AS jumlah_miskonsepsi,
                SUM(CASE WHEN s.id IS NOT NULL AND j.waktu_ms IS NOT NULL AND j.waktu_ms < 2500 AND j.benar = 0 THEN 1 ELSE 0 END) AS jawab_terburu
         FROM siswa sw
         LEFT JOIN jawaban j ON ${joinConditions.join(" AND ")}
         ${soalJoin}
         WHERE sw.kelas_id = ?
         GROUP BY sw.id
         ORDER BY (COUNT(s.id) = 0) DESC, persen_benar ASC, jumlah_miskonsepsi DESC`,
        siswaParams
    );

    const siswaPerluPerhatian = siswaRows
        .map((row) => {
            const jumlahJawaban = Number(row.jumlah_jawaban) || 0;
            const persenBenar = row.persen_benar !== null ? Number(row.persen_benar) : null;
            const miskonsepsi = Number(row.jumlah_miskonsepsi) || 0;
            const jawabTerburu = Number(row.jawab_terburu) || 0;

            const alasanList = [];
            if (jumlahJawaban === 0) {
                alasanList.push("Belum memiliki riwayat jawaban pada sesi/latihan");
            } else {
                if (persenBenar < 60) {
                    alasanList.push(`Akurasi rendah (${persenBenar}%)`);
                }
                if (miskonsepsi > 0) {
                    alasanList.push(`${miskonsepsi} jawaban yakin tapi salah (miskonsepsi)`);
                }
                if (jawabTerburu > 0) {
                    alasanList.push(`${jawabTerburu} kali menjawab terburu-buru (< 2,5 detik) dan salah`);
                }
            }

            if (alasanList.length === 0) return null;

            return {
                siswa_id: row.id,
                nama: row.nama,
                nis: row.nis,
                tim_default: row.tim_default,
                jumlah_jawaban: jumlahJawaban,
                persen_benar: persenBenar,
                jumlah_miskonsepsi: miskonsepsi,
                alasan: alasanList.join("; ")
            };
        })
        .filter(Boolean);

    // 4. Soal tersulit
    const [soalRows] = await db.query(
        `SELECT s.id AS soal_id, s.kuis_id, s.teks, s.bloom, s.kesulitan,
                ROUND(AVG(j.benar) * 100) AS persen_benar,
                COUNT(*) AS jumlah_jawaban,
                SUM(CASE WHEN j.yakin = 'yakin' AND j.benar = 0 THEN 1 ELSE 0 END) AS jumlah_miskonsepsi
         FROM jawaban j
         INNER JOIN soal s ON s.id = j.soal_id
         INNER JOIN siswa sw ON sw.id = j.siswa_id
         WHERE ${whereClause}
         GROUP BY s.id
         ORDER BY persen_benar ASC, jumlah_miskonsepsi DESC, jumlah_jawaban DESC
         LIMIT 10`,
        params
    );

    const soalTersulit = soalRows.map((row) => ({
        soal_id: row.soal_id,
        kuis_id: row.kuis_id,
        teks: row.teks,
        bloom: row.bloom,
        kesulitan: row.kesulitan,
        persen_benar: Number(row.persen_benar) || 0,
        jumlah_jawaban: Number(row.jumlah_jawaban) || 0,
        jumlah_miskonsepsi: Number(row.jumlah_miskonsepsi) || 0
    }));

    return {
        ringkasan,
        akurasi_bloom: akurasiBloom,
        siswa_perlu_perhatian: siswaPerluPerhatian,
        soal_tersulit: soalTersulit
    };
};

module.exports = {
    getLaporanKelas
};
