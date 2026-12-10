const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const { ubahSiswa, hapusSiswa } = require("../controllers/siswa.controller");

router.use(authGuru);

router.put("/:id", ubahSiswa);
router.delete("/:id", hapusSiswa);

module.exports = router;
