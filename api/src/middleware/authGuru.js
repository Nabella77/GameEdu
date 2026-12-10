const jwt = require("jsonwebtoken");

const authGuru = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                data: null,
                pesan: "Token autentikasi tidak ditemukan."
            });
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                data: null,
                pesan: "Token autentikasi tidak ditemukan."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role && decoded.role !== "guru") {
            return res.status(403).json({
                data: null,
                pesan: "Akses ditolak. Endpoint ini khusus untuk guru."
            });
        }

        req.guru = {
            id: decoded.id,
            email: decoded.email,
            nama: decoded.nama
        };

        return next();
    } catch (error) {
        return res.status(401).json({
            data: null,
            pesan: "Token tidak valid atau sudah kedaluwarsa."
        });
    }
};

module.exports = authGuru;
