const express = require("express");
const router = express.Router();

const { loginGuru } = require("../controllers/authController");

// POST /api/auth/login
router.post("/login", loginGuru);

module.exports = router;