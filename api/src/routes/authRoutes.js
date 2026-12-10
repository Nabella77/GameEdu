const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const {
    loginGuru,
    pairingSmartboard,
    ambilProfilGuru,
    ubahProfilGuru
} = require("../controllers/authController");

// POST /api/auth/login
router.post("/login", loginGuru);

// POST /api/auth/pairing
router.post("/pairing", authGuru, pairingSmartboard);

// GET & PUT /api/auth/profile
router.get("/profile", authGuru, ambilProfilGuru);
router.put("/profile", authGuru, ubahProfilGuru);

module.exports = router;
