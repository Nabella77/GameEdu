const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

async function runSeed() {
    let connection;
    const dbName = process.env.DB_NAME || "dolan";

    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
        throw new Error(`Nama database tidak valid: ${dbName}`);
    }

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
            database: dbName,
            port: Number(process.env.DB_PORT) || 3306,
            multipleStatements: true
        });

        const seedPath = path.join(__dirname, "seed.sql");
        let sql = fs.readFileSync(seedPath, "utf8");
        sql = sql.replace(/USE\s+dolan\s*;/gi, "");

        await connection.query(sql);
        console.log(`Seed database '${dbName}' berhasil dijalankan!`);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

if (require.main === module) {
    runSeed().catch((error) => {
        console.error("Gagal menjalankan seed database:", error.message);
        process.exitCode = 1;
    });
}

module.exports = { runSeed };
