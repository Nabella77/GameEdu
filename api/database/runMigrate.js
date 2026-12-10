const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const TABLES_DROP_ORDER = [
    "jawaban",
    "latihan",
    "petak_sawah",
    "peserta_sesi",
    "sesi",
    "smartboard",
    "opsi",
    "soal",
    "kuis",
    "siswa",
    "kelas",
    "guru"
];

async function runMigrate({ fresh = false } = {}) {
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
            port: Number(process.env.DB_PORT) || 3306,
            multipleStatements: true
        });

        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        await connection.query(`USE \`${dbName}\`;`);

        if (fresh) {
            await connection.query("SET FOREIGN_KEY_CHECKS = 0;");
            for (const table of TABLES_DROP_ORDER) {
                await connection.query(`DROP TABLE IF EXISTS \`${table}\`;`);
            }
            await connection.query("SET FOREIGN_KEY_CHECKS = 1;");
            console.log(`Tabel lama di database '${dbName}' berhasil dihapus (--fresh).`);
        }

        const schemaPath = path.join(__dirname, "schema.sql");
        let sql = fs.readFileSync(schemaPath, "utf8");

        // Pastikan statement CREATE DATABASE/USE di schema.sql mengikuti DB_NAME dari .env
        sql = sql
            .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS\s+dolan\s*;/gi, "")
            .replace(/USE\s+dolan\s*;/gi, "");

        await connection.query(sql);
        console.log(`Migrasi schema.sql ke database '${dbName}' berhasil!`);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

if (require.main === module) {
    const fresh = process.argv.includes("--fresh");
    runMigrate({ fresh }).catch((error) => {
        console.error("Gagal menjalankan migrasi database:", error.message);
        process.exitCode = 1;
    });
}

module.exports = { runMigrate };
