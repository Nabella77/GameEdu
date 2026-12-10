const crypto = require("crypto");
const db = require("../config/db");

const formatSesi = (row) => {
    if (!row) return null;
    return {
        ...row,
        kodeRoom: row.kode_room
    };
};

const generateKodeRoomUnik = async () => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
        const kode = String(crypto.randomInt(100000, 1000000));
        const [rows] = await db.query(
            "SELECT id FROM sesi WHERE kode_room = ?",
            [kode]
        );
        if (rows.length === 0) {
            return kode;
        }
    }

    throw new Error("Gagal menghasilkan kode room unik.");
};

const findAllByGuru = async (guruId, filters = {}) => {
    const conditions = ["se.guru_id = ?"];
    const params = [guruId];

    if (filters.status) {
        conditions.push("se.status = ?");
        params.push(filters.status);
    }

    const [rows] = await db.query(
        `SELECT se.id, se.guru_id, se.kuis_id, se.kelas_id, se.nama, se.template,
                se.mode, se.kode_room, se.status, se.jadwal, se.mulai_at, se.selesai_at,
                k.judul AS kuis_judul,
                kl.nama AS kelas_nama,
                COUNT(ps.id) AS jumlah_peserta
         FROM sesi se
         INNER JOIN kuis k ON k.id = se.kuis_id
         INNER JOIN kelas kl ON kl.id = se.kelas_id
         LEFT JOIN peserta_sesi ps ON ps.sesi_id = se.id
         WHERE ${conditions.join(" AND ")}
         GROUP BY se.id
         ORDER BY se.id DESC`,
        params
    );

    return rows.map(formatSesi);
};

const findByIdAndGuru = async (id, guruId) => {
    const [rows] = await db.query(
        `SELECT se.id, se.guru_id, se.kuis_id, se.kelas_id, se.nama, se.template,
                se.mode, se.kode_room, se.status, se.jadwal, se.mulai_at, se.selesai_at,
                k.judul AS kuis_judul,
                kl.nama AS kelas_nama
         FROM sesi se
         INNER JOIN kuis k ON k.id = se.kuis_id
         INNER JOIN kelas kl ON kl.id = se.kelas_id
         WHERE se.id = ? AND se.guru_id = ?`,
        [id, guruId]
    );
    return formatSesi(rows[0]);
};

const findDetailByIdAndGuru = async (id, guruId) => {
    const sesi = await findByIdAndGuru(id, guruId);
    if (!sesi) return null;

    const [soalRows] = await db.query(
        `SELECT id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan
         FROM soal
         WHERE kuis_id = ?
         ORDER BY id ASC`,
        [sesi.kuis_id]
    );

    let questions = [];
    if (soalRows.length > 0) {
        const soalIds = soalRows.map((s) => s.id);
        const [opsiRows] = await db.query(
            `SELECT id, soal_id, huruf, teks, is_kunci
             FROM opsi
             WHERE soal_id IN (?)
             ORDER BY soal_id ASC, huruf ASC`,
            [soalIds]
        );
        const opsiBySoal = new Map();
        for (const o of opsiRows) {
            if (!opsiBySoal.has(o.soal_id)) opsiBySoal.set(o.soal_id, []);
            opsiBySoal.get(o.soal_id).push({ ...o, is_kunci: Boolean(o.is_kunci) });
        }
        questions = soalRows.map((s) => ({
            ...s,
            durasiDetik: s.durasi_detik,
            opsi: opsiBySoal.get(s.id) || []
        }));
    }

    const [pesertaRows] = await db.query(
        `SELECT ps.id, ps.siswa_id, sw.nama, ps.tim, ps.poin, ps.tereliminasi
         FROM peserta_sesi ps
         INNER JOIN siswa sw ON sw.id = ps.siswa_id
         WHERE ps.sesi_id = ?
         ORDER BY ps.poin DESC, ps.id ASC`,
        [id]
    );

    return {
        ...sesi,
        questions,
        peserta: pesertaRows
    };
};

const create = async ({ guruId, kuisId, kelasId, nama, template, mode, status, jadwal }) => {
    const kodeRoom = await generateKodeRoomUnik();
    const [result] = await db.query(
        `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [guruId, kuisId, kelasId, nama, template, mode, kodeRoom, status, jadwal || null]
    );

    return findByIdAndGuru(result.insertId, guruId);
};

const updateByIdAndGuru = async (
    id,
    guruId,
    { kuisId, kelasId, nama, template, mode, status, jadwal, mulaiAt, selesaiAt }
) => {
    await db.query(
        `UPDATE sesi
         SET kuis_id = ?, kelas_id = ?, nama = ?, template = ?, mode = ?,
             status = ?, jadwal = ?, mulai_at = ?, selesai_at = ?
         WHERE id = ? AND guru_id = ?`,
        [
            kuisId,
            kelasId,
            nama,
            template,
            mode,
            status,
            jadwal || null,
            mulaiAt || null,
            selesaiAt || null,
            id,
            guruId
        ]
    );

    return findByIdAndGuru(id, guruId);
};

const hasUsageReferences = async (id) => {
    const [[pesertaCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id = ?",
        [id]
    );
    if (pesertaCount.total > 0) return true;

    const [[petakCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM petak_sawah WHERE sesi_id = ?",
        [id]
    );
    if (petakCount.total > 0) return true;

    const [[jawabanCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM jawaban WHERE sesi_id = ?",
        [id]
    );
    return jawabanCount.total > 0;
};

const removeByIdAndGuru = async (id, guruId) => {
    const [result] = await db.query(
        "DELETE FROM sesi WHERE id = ? AND guru_id = ?",
        [id, guruId]
    );
    return result.affectedRows > 0;
};

module.exports = {
    findAllByGuru,
    findByIdAndGuru,
    findDetailByIdAndGuru,
    create,
    updateByIdAndGuru,
    hasUsageReferences,
    removeByIdAndGuru
};
