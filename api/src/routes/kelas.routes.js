const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const {
    ambilDaftarKelas,
    buatKelas,
    ubahKelas,
    hapusKelas
} = require("../controllers/kelas.controller");
const {
    ambilSiswaPerKelas,
    tambahSiswa
} = require("../controllers/siswa.controller");

router.use(authGuru);

router.get("/", ambilDaftarKelas);
router.post("/", buatKelas);
router.put("/:id", ubahKelas);
router.delete("/:id", hapusKelas);

router.get("/:id/siswa", ambilSiswaPerKelas);
router.post("/:id/siswa", tambahSiswa);

module.exports = router;
