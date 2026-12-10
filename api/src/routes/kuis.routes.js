const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const {
    ambilDaftarKuis,
    buatKuis,
    ambilDetailKuis,
    ubahKuis,
    hapusKuis
} = require("../controllers/kuis.controller");

router.use(authGuru);

router.get("/", ambilDaftarKuis);
router.post("/", buatKuis);
router.get("/:id", ambilDetailKuis);
router.put("/:id", ubahKuis);
router.delete("/:id", hapusKuis);

module.exports = router;
