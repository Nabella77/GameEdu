const { runMigrate } = require("./runMigrate");
const { runSeed } = require("./runSeed");

async function setupDb() {
    const fresh = process.argv.includes("--fresh");
    await runMigrate({ fresh });
    await runSeed();
    console.log("Setup database DOLAN (migrate + seed) selesai!");
}

setupDb().catch((error) => {
    console.error("Gagal melakukan setup database:", error.message);
    process.exitCode = 1;
});
