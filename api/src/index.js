const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const kuisRoutes = require("./routes/kuis.routes");
const soalRoutes = require("./routes/soal.routes");
const kelasRoutes = require("./routes/kelas.routes");
const siswaRoutes = require("./routes/siswa.routes");
const sesiRoutes = require("./routes/sesi.routes");
const laporanRoutes = require("./routes/laporan.routes");

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(
    cors({
        origin: corsOrigin === "*" ? "*" : corsOrigin.split(",").map((o) => o.trim())
    })
);
app.use(express.json());

// Halaman utama API
app.get("/", (req, res) => {
    res.json({
        data: { service: "API DOLAN" },
        pesan: "API DOLAN berhasil dijalankan!"
    });
});

// Tes koneksi database
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            data: {
                database: "Terhubung"
            },
            pesan: "Backend dan database DOLAN berjalan dengan baik."
        });
    } catch (error) {
        res.status(500).json({
            data: null,
            pesan: "Database gagal terhubung."
        });
    }
});

// Routes REST Guru
app.use("/api/auth", authRoutes);
app.use("/api/kuis", kuisRoutes);
app.use("/api/soal", soalRoutes);
app.use("/api/kelas", kelasRoutes);
app.use("/api/siswa", siswaRoutes);
app.use("/api/sesi", sesiRoutes);
app.use("/api/laporan", laporanRoutes);

// Handler 404 untuk endpoint tidak dikenal
app.use((req, res) => {
    res.status(404).json({
        data: null,
        pesan: "Endpoint tidak ditemukan."
    });
});

// Middleware error global
app.use(errorHandler);

// Menjalankan server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server DOLAN berjalan di http://localhost:${PORT}`);
});
