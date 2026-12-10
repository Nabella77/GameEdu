const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const {
    ambilDaftarSesi,
    ambilDetailSesi,
    buatSesi,
    ubahSesi,
    hapusSesi
} = require("../controllers/sesi.controller");

router.use(authGuru);

router.get("/", ambilDaftarSesi);
router.get("/:id", ambilDetailSesi);
router.post("/", buatSesi);
router.put("/:id", ubahSesi);
router.delete("/:id", hapusSesi);

module.exports = router;
