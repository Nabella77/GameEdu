const jwt = require("jsonwebtoken");

/**
 * Middleware autentikasi JWT khusus siswa (aplikasi mobile).
 * Memverifikasi header `Authorization: Bearer <token>` dan menyimpan
 * identitas siswa (`id`, `kelasId`, `nama`, `tim`) ke `req.siswa`.
 */
function authSiswa(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            data: null,
            pesan: "Token autentikasi siswa tidak ditemukan."
        });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({
            data: null,
            pesan: "Token autentikasi siswa tidak valid."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (
            !decoded ||
            !decoded.id ||
            !decoded.kelasId ||
            (decoded.role && decoded.role !== "siswa")
        ) {
            return res.status(401).json({
                data: null,
                pesan: "Token bukan token siswa yang valid."
            });
        }

        req.siswa = {
            id: decoded.id,
            kelasId: decoded.kelasId,
            nama: decoded.nama,
            tim: decoded.tim
        };

        return next();
    } catch (error) {
        const pesan =
            error.name === "TokenExpiredError"
                ? "Sesi login siswa telah berakhir, silakan masuk kembali."
                : "Token siswa tidak valid.";

        return res.status(401).json({
            data: null,
            pesan
        });
    }
}

module.exports = authSiswa;
