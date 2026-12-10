require("dotenv").config();

const db = require("./src/config/db");
const bcrypt = require("bcryptjs");

async function buatGuru() {
    try {
        const nama = "Guru DOLAN";
        const email = "guru@dolan.com";
        const password = "Guru12345!";
        const mapel = "Informatika";
        const sekolah = "Sekolah DOLAN";

        // Periksa apakah email sudah terdaftar
        const [cek] = await db.query(
            "SELECT id FROM guru WHERE email = ?",
            [email]
        );

        if (cek.length > 0) {
            console.log("Akun guru sudah tersedia.");
            return;
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Simpan guru ke database
        await db.query(
            `INSERT INTO guru
            (nama, email, password_hash, mapel, sekolah)
            VALUES (?, ?, ?, ?, ?)`,
            [nama, email, passwordHash, mapel, sekolah]
        );

        console.log("Akun guru berhasil dibuat!");

    } catch (error) {
        console.error("Gagal membuat akun:", error.message);
    } finally {
        await db.end();
    }
}

buatGuru();