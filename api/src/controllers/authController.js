const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Login Guru
const loginGuru = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({
                pesan: "Email dan password wajib diisi."
            });
        }

        // Cari guru berdasarkan email
        const [rows] = await db.query(
            "SELECT * FROM guru WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                pesan: "Email atau password salah."
            });
        }

        const guru = rows[0];

        // Periksa password
        const passwordCocok = await bcrypt.compare(
            password,
            guru.password_hash
        );

        if (!passwordCocok) {
            return res.status(401).json({
                pesan: "Email atau password salah."
            });
        }

        // Buat token JWT
        const token = jwt.sign(
            {
                id: guru.id,
                email: guru.email,
                nama: guru.nama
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
        console.error("Login guru error:", error);

        return res.status(500).json({
            pesan: "Terjadi kesalahan pada server."
        });
    }
};

module.exports = { loginGuru };