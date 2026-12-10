const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const mobileRoutes = require("./routes/mobile.routes");
const { initRealtime } = require("./realtime");

const app = express();
const server = http.createServer(app);

const corsOrigin = process.env.CORS_ORIGIN || "*";

app.use(cors({ origin: corsOrigin }));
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
            pesan: "Database gagal terhubung.",
            error: error.message
        });
    }
});

// Routes REST API
app.use("/api/auth", authRoutes);
app.use("/api/mobile", mobileRoutes);

// Integrasi Socket.io Realtime
const io = new Server(server, {
    cors: {
        origin: corsOrigin,
        methods: ["GET", "POST"]
    }
});

initRealtime(io);

// Menjalankan server (mendengarkan 0.0.0.0 agar dapat diakses dari HP di Wi-Fi yang sama)
const PORT = process.env.PORT || 5000;

if (require.main === module) {
    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Server DOLAN (REST + Socket.io) berjalan di http://localhost:${PORT}`);
    });
}

module.exports = { app, server, io };
