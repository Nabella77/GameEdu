const errorHandler = (err, req, res, next) => {
    console.error("Server error:", err);

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            data: null,
            pesan: "Format JSON pada request body tidak valid."
        });
    }

    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            data: null,
            pesan: "Data sudah terdaftar (duplikat)."
        });
    }

    if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
            data: null,
            pesan: "Referensi data tidak ditemukan."
        });
    }

    if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
            data: null,
            pesan: "Data tidak dapat dihapus karena masih digunakan oleh data lain."
        });
    }

    const statusCode = err.statusCode || err.status || 500;
    const pesan =
        statusCode === 500 && !err.expose
            ? "Terjadi kesalahan pada server."
            : err.message || "Terjadi kesalahan pada server.";

    return res.status(statusCode).json({
        data: null,
        pesan
    });
};

module.exports = errorHandler;
