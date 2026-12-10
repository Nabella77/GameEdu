const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const { ambilLaporanKelas } = require("../controllers/laporan.controller");

router.use(authGuru);

router.get("/kelas/:id", ambilLaporanKelas);

module.exports = router;
