const crypto = require("crypto");
const db = require("../config/db");

const KODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const generateKodeGabungUnik = async () => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
        let suffix = "";
        for (let i = 0; i < 3; i += 1) {
            const idx = crypto.randomInt(0, KODE_CHARS.length);
            suffix += KODE_CHARS[idx];
        }
        const kode = `KLS-${suffix}`;
        const [rows] = await db.query(
            "SELECT id FROM kelas WHERE kode_gabung = ?",
            [kode]
        );
        if (rows.length === 0) {
            return kode;
        }
    }

    throw new Error("Gagal menghasilkan kode bergabung unik.");
};

const findAllByGuru = async (guruId) => {
    const [rows] = await db.query(
        `SELECT k.id, k.guru_id, k.nama, k.tahun_ajaran, k.kode_gabung,
                COUNT(s.id) AS jumlah_siswa
         FROM kelas k
         LEFT JOIN siswa s ON s.kelas_id = k.id
         WHERE k.guru_id = ?
         GROUP BY k.id
         ORDER BY k.id DESC`,
        [guruId]
    );
    return rows;
};

const findByIdAndGuru = async (id, guruId) => {
    const [rows] = await db.query(
        `SELECT id, guru_id, nama, tahun_ajaran, kode_gabung
         FROM kelas
         WHERE id = ? AND guru_id = ?`,
        [id, guruId]
    );
    return rows[0] || null;
};

const create = async ({ guruId, nama, tahunAjaran }) => {
    const kodeGabung = await generateKodeGabungUnik();
    const [result] = await db.query(
        `INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung)
         VALUES (?, ?, ?, ?)`,
        [guruId, nama, tahunAjaran || null, kodeGabung]
    );
    return findByIdAndGuru(result.insertId, guruId);
};

const updateByIdAndGuru = async (id, guruId, { nama, tahunAjaran }) => {
    await db.query(
        `UPDATE kelas
         SET nama = ?, tahun_ajaran = ?
         WHERE id = ? AND guru_id = ?`,
        [nama, tahunAjaran || null, id, guruId]
    );
    return findByIdAndGuru(id, guruId);
};

const hasUsageReferences = async (id) => {
    const [[siswaCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM siswa WHERE kelas_id = ?",
        [id]
    );
    if (siswaCount.total > 0) return true;

    const [[sesiCount]] = await db.query(
        "SELECT COUNT(*) AS total FROM sesi WHERE kelas_id = ?",
        [id]
    );
    return sesiCount.total > 0;
};

const removeByIdAndGuru = async (id, guruId) => {
    const [result] = await db.query(
        "DELETE FROM kelas WHERE id = ? AND guru_id = ?",
        [id, guruId]
    );
    return result.affectedRows > 0;
};

module.exports = {
    findAllByGuru,
    findByIdAndGuru,
    create,
    updateByIdAndGuru,
    hasUsageReferences,
    removeByIdAndGuru
};
