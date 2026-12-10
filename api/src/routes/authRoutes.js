const express = require("express");
const router = express.Router();

const authGuru = require("../middleware/authGuru");
const { loginGuru, pairingSmartboard } = require("../controllers/authController");

// POST /api/auth/login
router.post("/login", loginGuru);

// POST /api/auth/pairing
router.post("/pairing", authGuru, pairingSmartboard);

module.exports = router;
