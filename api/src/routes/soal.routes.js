const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const {
    ambilDaftarSoal,
    buatSoal,
    ubahSoal,
    hapusSoal
} = require("../controllers/soal.controller");

router.use(authGuru);

router.get("/", ambilDaftarSoal);
router.post("/", buatSoal);
router.put("/:id", ubahSoal);
router.delete("/:id", hapusSoal);

module.exports = router;
