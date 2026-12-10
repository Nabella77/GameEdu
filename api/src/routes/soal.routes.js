const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const { buatSoal, ubahSoal, hapusSoal } = require("../controllers/soal.controller");

router.use(authGuru);

router.post("/", buatSoal);
router.put("/:id", ubahSoal);
router.delete("/:id", hapusSoal);

module.exports = router;
