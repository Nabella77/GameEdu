const db = require("../config/db");

const findAllByGuru = async (guruId, kuisId = null) => {
    const conditions = ["k.guru_id = ?"];
    const params = [guruId];

    if (kuisId) {
        conditions.push("s.kuis_id = ?");
        params.push(kuisId);
    }

    const [soalRows] = await db.query(
        `SELECT s.id, s.kuis_id, s.tipe, s.teks, s.bloom, s.kesulitan, s.durasi_detik, s.pembahasan,
                k.judul AS kuis_judul
         FROM soal s
         INNER JOIN kuis k ON k.id = s.kuis_id
         WHERE ${conditions.join(" AND ")}
         ORDER BY s.id DESC`,
        params
    );

    if (soalRows.length === 0) return [];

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
        if (!opsiBySoal.has(opsi.soal_id)) {
            opsiBySoal.set(opsi.soal_id, []);
        }
        opsiBySoal.get(opsi.soal_id).push({
            ...opsi,
            is_kunci: Boolean(opsi.is_kunci)
        });
    }

    return soalRows.map((s) => ({
        ...s,
        opsi: opsiBySoal.get(s.id) || []
    }));
};

const findByIdAndGuru = async (id, guruId) => {
    const [rows] = await db.query(
        `SELECT s.id, s.kuis_id, s.tipe, s.teks, s.bloom, s.kesulitan, s.durasi_detik, s.pembahasan
         FROM soal s
         INNER JOIN kuis k ON k.id = s.kuis_id
         WHERE s.id = ? AND k.guru_id = ?`,
        [id, guruId]
    );
    if (rows.length === 0) return null;

    const [opsiRows] = await db.query(
        `SELECT id, soal_id, huruf, teks, is_kunci
         FROM opsi
         WHERE soal_id = ?
         ORDER BY huruf ASC`,
        [id]
    );

    return {
        ...rows[0],
        opsi: opsiRows.map((o) => ({
            ...o,
            is_kunci: Boolean(o.is_kunci)
        }))
    };
};

const create = async ({ kuisId, tipe, teks, bloom, kesulitan, durasiDetik, pembahasan, opsi }, guruId) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [result] = await connection.query(
            `INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [kuisId, tipe, teks, bloom, kesulitan, durasiDetik, pembahasan || null]
        );

        const soalId = result.insertId;

        if (Array.isArray(opsi) && opsi.length > 0) {
            const values = opsi.map((o) => [soalId, o.huruf, o.teks, o.is_kunci ? 1 : 0]);
            await connection.query(
                "INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES ?",
                [values]
            );
        }

        await connection.commit();
        return findByIdAndGuru(soalId, guruId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const updateByIdAndGuru = async (
    id,
    guruId,
    { tipe, teks, bloom, kesulitan, durasiDetik, pembahasan, opsi }
) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        await connection.query(
            `UPDATE soal
             SET tipe = ?, teks = ?, bloom = ?, kesulitan = ?, durasi_detik = ?, pembahasan = ?
             WHERE id = ?`,
            [tipe, teks, bloom, kesulitan, durasiDetik, pembahasan || null, id]
        );

        if (Array.isArray(opsi)) {
            const [[jawabanRef]] = await connection.query(
                `SELECT COUNT(*) AS total
                 FROM jawaban j
                 INNER JOIN opsi o ON o.id = j.opsi_id
                 WHERE o.soal_id = ?`,
                [id]
            );

            if (jawabanRef.total === 0) {
                await connection.query("DELETE FROM opsi WHERE soal_id = ?", [id]);
                if (opsi.length > 0) {
                    const values = opsi.map((o) => [id, o.huruf, o.teks, o.is_kunci ? 1 : 0]);
                    await connection.query(
                        "INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES ?",
                        [values]
                    );
                }
            } else {
                const [existingOpsi] = await connection.query(
                    "SELECT id, huruf FROM opsi WHERE soal_id = ?",
                    [id]
                );
                const existingByHuruf = new Map(existingOpsi.map((o) => [o.huruf, o.id]));

                for (const item of opsi) {
                    if (existingByHuruf.has(item.huruf)) {
                        await connection.query(
                            "UPDATE opsi SET teks = ?, is_kunci = ? WHERE id = ?",
                            [item.teks, item.is_kunci ? 1 : 0, existingByHuruf.get(item.huruf)]
                        );
                    } else {
                        await connection.query(
                            "INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)",
                            [id, item.huruf, item.teks, item.is_kunci ? 1 : 0]
                        );
                    }
                }
            }
        }

        await connection.commit();
        return findByIdAndGuru(id, guruId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const hasJawabanReferences = async (id) => {
    const [[row]] = await db.query(
        "SELECT COUNT(*) AS total FROM jawaban WHERE soal_id = ?",
        [id]
    );
    return row.total > 0;
};

const removeById = async (id) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query("DELETE FROM opsi WHERE soal_id = ?", [id]);
        const [result] = await connection.query("DELETE FROM soal WHERE id = ?", [id]);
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
    create,
    updateByIdAndGuru,
    hasJawabanReferences,
    removeById
};
