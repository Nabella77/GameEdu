const db = require("../config/db");

const findAllByGuru = async (guruId, filters = {}) => {
    const conditions = ["k.guru_id = ?"];
    const params = [guruId];

    if (filters.status) {
        conditions.push("k.status = ?");
        params.push(filters.status);
    }

    if (filters.mapel) {
        conditions.push("k.mapel = ?");
        params.push(filters.mapel);
    }

    const [rows] = await db.query(
        `SELECT k.id, k.guru_id, k.judul, k.mapel, k.bab, k.kelas_sasaran, k.status,
                COUNT(s.id) AS jumlah_soal
         FROM kuis k
         LEFT JOIN soal s ON s.kuis_id = k.id
         WHERE ${conditions.join(" AND ")}
         GROUP BY k.id
         ORDER BY k.id DESC`,
        params
    );

    return rows;
};

const findByIdAndGuru = async (id, guruId) => {
    const [rows] = await db.query(
        `SELECT id, guru_id, judul, mapel, bab, kelas_sasaran, status
         FROM kuis
         WHERE id = ? AND guru_id = ?`,
        [id, guruId]
    );
    return rows[0] || null;
};

const findDetailByIdAndGuru = async (id, guruId) => {
    const kuis = await findByIdAndGuru(id, guruId);
    if (!kuis) return null;

    const [soalRows] = await db.query(
        `SELECT id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan
         FROM soal
         WHERE kuis_id = ?
         ORDER BY id ASC`,
        [id]
    );

    if (soalRows.length === 0) {
        return { ...kuis, soal: [] };
    }

    const soalIds = soalRows.map((s) => s.id);
    const [opsiRows] = await db.query(
        `SELECT id, soal_id, huruf, teks, is_kunci
         FROM opsi
         WHERE soal_id IN (?)
         ORDER BY soal_id ASC, huruf ASC`,
        [soalIds]
    );

    const opsiBySoal = new Map();
    for (const opsi of opsiRows) {
        const formatted = {
            ...opsi,
            is_kunci: Boolean(opsi.is_kunci)
        };
        if (!opsiBySoal.has(opsi.soal_id)) {
            opsiBySoal.set(opsi.soal_id, []);
        }
        opsiBySoal.get(opsi.soal_id).push(formatted);
    }

    const soal = soalRows.map((s) => ({
        ...s,
        opsi: opsiBySoal.get(s.id) || []
    }));

    return { ...kuis, soal };
};

const create = async ({ guruId, judul, mapel, bab, kelasSasaran, status }) => {
    const [result] = await db.query(
        `INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [guruId, judul, mapel || null, bab || null, kelasSasaran || null, status || "draf"]
    );

    return findByIdAndGuru(result.insertId, guruId);
};

const updateByIdAndGuru = async (id, guruId, { judul, mapel, bab, kelasSasaran, status }) => {
    await db.query(
        `UPDATE kuis
         SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ?
         WHERE id = ? AND guru_id = ?`,
        [judul, mapel || null, bab || null, kelasSasaran || null, status, id, guruId]
    );

    return findByIdAndGuru(id, guruId);
};

const hasUsageReferences = async (id) => {
    const [[sesiCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM sesi WHERE kuis_id = ?",
        [id]
    );
    if (sesiCount.total > 0) return true;

    const [[latihanCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM latihan WHERE kuis_id = ?",
        [id]
    );
    if (latihanCount.total > 0) return true;

    const [[jawabanCount]] = await db.query(
        `SELECT COUNT(*) AS total
         FROM jawaban j
         INNER JOIN soal s ON s.id = j.soal_id
         WHERE s.kuis_id = ?`,
        [id]
    );
    return jawabanCount.total > 0;
};

const removeByIdAndGuru = async (id, guruId) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        await connection.query(
            `DELETE o FROM opsi o
             INNER JOIN soal s ON s.id = o.soal_id
             WHERE s.kuis_id = ?`,
            [id]
        );
        await connection.query("DELETE FROM soal WHERE kuis_id = ?", [id]);
        const [result] = await connection.query(
            "DELETE FROM kuis WHERE id = ? AND guru_id = ?",
            [id, guruId]
        );

        await connection.commit();
        return result.affectedRows > 0;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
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
