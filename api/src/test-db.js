const db = require("./config/db");

async function testConnection() {
    try {
        const [rows] = await db.query("SELECT 1 AS hasil");

        console.log("Koneksi database DOLAN berhasil!");
        console.log(rows);

    } catch (error) {
        console.error("Koneksi database gagal:", error.message);
    } finally {
        await db.end();
    }
}

testConnection();