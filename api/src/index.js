const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Halaman utama API
app.get("/", (req, res) => {
    res.json({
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
            pesan: "Database gagal terhubung.",
            error: error.message
        });
    }
});

// Menjalankan server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server DOLAN berjalan di http://localhost:${PORT}`);
});