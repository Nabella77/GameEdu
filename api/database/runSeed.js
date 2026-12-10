const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

async function runSeed() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
            database: process.env.DB_NAME || "dolan",
            port: Number(process.env.DB_PORT) || 3306,
            multipleStatements: true
        });

        const seedPath = path.join(__dirname, "seed.sql");
        const sql = fs.readFileSync(seedPath, "utf8");

        await connection.query(sql);
        console.log("Seed database DOLAN berhasil dijalankan!");
    } catch (error) {
        console.error("Gagal menjalankan seed database:", error.message);
        process.exitCode = 1;
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

runSeed();
