const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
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
const smartboardRoutes = require("./routes/smartboard.routes");
const mobileRoutes = require("./routes/mobile.routes");
const { initRealtime } = require("./realtime");

const app = express();
const server = http.createServer(app);

const corsOrigin = process.env.CORS_ORIGIN || "*";
const parsedCorsOrigin =
    corsOrigin === "*" ? "*" : corsOrigin.split(",").map((o) => o.trim());

app.use(cors({ origin: parsedCorsOrigin }));
app.use(express.json());

// Halaman utama API
app.get("/", (req, res) => {
    res.json({
        data: { nama: "API DOLAN", versi: "1.0.0" },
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

// Routes REST API (Guru & Mobile)
app.use("/api/auth", authRoutes);
app.use("/api/kuis", kuisRoutes);
app.use("/api/soal", soalRoutes);
app.use("/api/kelas", kelasRoutes);
app.use("/api/siswa", siswaRoutes);
app.use("/api/sesi", sesiRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/api/smartboard", smartboardRoutes);
app.use("/api/mobile", mobileRoutes);

// Integrasi Socket.io Realtime
const io = new Server(server, {
    cors: {
        origin: parsedCorsOrigin,
        methods: ["GET", "POST"]
    }
});

initRealtime(io);

// Handler 404 untuk endpoint tidak dikenal
app.use((req, res) => {
    res.status(404).json({
        data: null,
        pesan: "Endpoint tidak ditemukan."
    });
});

// Middleware error global
app.use(errorHandler);

// Menjalankan server (mendengarkan 0.0.0.0 agar dapat diakses dari HP di Wi-Fi yang sama)
const PORT = process.env.PORT || 5000;

if (require.main === module) {
    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Server DOLAN (REST + Socket.io) berjalan di http://localhost:${PORT}`);
    });
}

module.exports = { app, server, io };
