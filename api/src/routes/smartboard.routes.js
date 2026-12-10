const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authGuru = require("../middleware/authGuru");

router.use(authGuru);

router.get("/", async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT id, guru_id, nama, kode_pairing, terakhir_aktif
             FROM smartboard
             WHERE guru_id = ?
             ORDER BY terakhir_aktif DESC, id DESC`,
            [req.guru.id]
        );
        return res.status(200).json({
            data: rows,
            pesan: "Daftar smartboard berhasil diambil."
        });
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
