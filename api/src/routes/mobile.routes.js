const express = require("express");
const authSiswa = require("../middleware/authSiswa");
const {
    masukSiswa,
    getBeranda,
    gabungSesi,
    getDaftarLatihan,
    mulaiLatihan,
    jawabLatihan,
    getHasilLatihan,
    getPeringkat
} = require("../controllers/mobile.controller");

const router = express.Router();

// Publik (tanpa token siswa)
router.post("/masuk", masukSiswa);

// Terproteksi JWT siswa
router.use(authSiswa);

router.get("/beranda", getBeranda);
router.post("/sesi/gabung", gabungSesi);
router.get("/latihan", getDaftarLatihan);
router.post("/latihan/:kuisId/mulai", mulaiLatihan);
router.post("/latihan/percobaan/:id/jawab", jawabLatihan);
router.get("/latihan/percobaan/:id/hasil", getHasilLatihan);
router.get("/peringkat", getPeringkat);

module.exports = router;
