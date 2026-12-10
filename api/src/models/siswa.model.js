const db = require("../config/db");

const findByKelasId = async (kelasId) => {
    const [rows] = await db.query(
        `SELECT id, kelas_id, nama, nis, tim_default, login_terakhir
         FROM siswa
         WHERE kelas_id = ?
         ORDER BY nama ASC, id ASC`,
        [kelasId]
    );
    return rows;
};

const findByIdAndGuru = async (id, guruId) => {
    const [rows] = await db.query(
        `SELECT s.id, s.kelas_id, s.nama, s.nis, s.tim_default, s.login_terakhir
         FROM siswa s
         INNER JOIN kelas k ON k.id = s.kelas_id
         WHERE s.id = ? AND k.guru_id = ?`,
        [id, guruId]
    );
    return rows[0] || null;
};

const existsNisInKelas = async (kelasId, nis, excludeId = null) => {
    const params = [kelasId, nis];
    let query = "SELECT id FROM siswa WHERE kelas_id = ? AND nis = ?";
    if (excludeId) {
        query += " AND id != ?";
        params.push(excludeId);
    }
    const [rows] = await db.query(query, params);
    return rows.length > 0;
};

const create = async ({ kelasId, nama, nis, timDefault }) => {
    const [result] = await db.query(
        `INSERT INTO siswa (kelas_id, nama, nis, tim_default)
         VALUES (?, ?, ?, ?)`,
        [kelasId, nama, nis, timDefault]
    );
    const [rows] = await db.query(
        "SELECT id, kelas_id, nama, nis, tim_default, login_terakhir FROM siswa WHERE id = ?",
        [result.insertId]
    );
    return rows[0] || null;
};

const updateById = async (id, guruId, { nama, nis, timDefault }) => {
    await db.query(
        `UPDATE siswa
         SET nama = ?, nis = ?, tim_default = ?
         WHERE id = ?`,
        [nama, nis, timDefault, id]
    );
    return findByIdAndGuru(id, guruId);
};

const hasUsageReferences = async (id) => {
    const [[pesertaCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM peserta_sesi WHERE siswa_id = ?",
        [id]
    );
    if (pesertaCount.total > 0) return true;

    const [[latihanCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM latihan WHERE siswa_id = ?",
        [id]
    );
    if (latihanCount.total > 0) return true;

    const [[jawabanCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM jawaban WHERE siswa_id = ?",
        [id]
    );
    return jawabanCount.total > 0;
};

const removeById = async (id) => {
    const [result] = await db.query("DELETE FROM siswa WHERE id = ?", [id]);
    return result.affectedRows > 0;
};

module.exports = {
    findByKelasId,
    findByIdAndGuru,
    existsNisInKelas,
    create,
    updateById,
    hasUsageReferences,
    removeById
};
