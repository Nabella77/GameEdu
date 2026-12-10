const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Login Guru
const loginGuru = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                data: null,
                pesan: "Email dan password wajib diisi."
            });
        }

        const [rows] = await db.query(
            "SELECT * FROM guru WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                data: null,
                pesan: "Email atau password salah."
            });
        }

        const guru = rows[0];

        const passwordCocok = await bcrypt.compare(
            password,
            guru.password_hash
        );

        if (!passwordCocok) {
            return res.status(401).json({
                data: null,
                pesan: "Email atau password salah."
            });
        }

        const token = jwt.sign(
            {
                id: guru.id,
                email: guru.email,
                nama: guru.nama,
                role: "guru"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            data: {
                token,
                guru: {
                    id: guru.id,
                    nama: guru.nama,
                    email: guru.email,
                    mapel: guru.mapel,
                    sekolah: guru.sekolah
                }
            },
            pesan: "Login berhasil."
        });
    } catch (error) {
        return next(error);
    }
};

// Pairing Smartboard (butuh token guru)
const pairingSmartboard = async (req, res, next) => {
    try {
        const body = req.body || {};
        const kodePairing = (body.kodePairing || body.kode_pairing || "").trim();
        const nama = (body.nama || "").trim();

        if (!kodePairing) {
            return res.status(400).json({
                data: null,
                pesan: "Kode pairing wajib diisi."
            });
        }

        if (kodePairing.length > 30) {
            return res.status(400).json({
                data: null,
                pesan: "Kode pairing maksimal 30 karakter."
            });
        }

        const [existing] = await db.query(
            "SELECT * FROM smartboard WHERE kode_pairing = ?",
            [kodePairing]
        );

        let smartboardId;

        if (existing.length > 0) {
            smartboardId = existing[0].id;
            const namaBaru = nama || existing[0].nama;
            await db.query(
                `UPDATE smartboard
                 SET guru_id = ?, nama = ?, terakhir_aktif = NOW()
                 WHERE id = ?`,
                [req.guru.id, namaBaru, smartboardId]
            );
        } else {
            const namaDefault = nama || "Smartboard Kelas";
            const [result] = await db.query(
                `INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif)
                 VALUES (?, ?, ?, NOW())`,
                [req.guru.id, namaDefault, kodePairing]
            );
            smartboardId = result.insertId;
        }

        const [rows] = await db.query(
            "SELECT id, guru_id, nama, kode_pairing, terakhir_aktif FROM smartboard WHERE id = ?",
            [smartboardId]
        );

        return res.status(existing.length > 0 ? 200 : 201).json({
            data: rows[0],
            pesan: "Smartboard berhasil dihubungkan."
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { loginGuru, pairingSmartboard };
