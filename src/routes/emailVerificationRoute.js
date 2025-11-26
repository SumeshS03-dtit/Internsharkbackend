const express = require("express");
const { requestOTP, verifyOTP } = require("../controllers/emailVerificationController");

const router = express.Router();

// Request OTP
router.post("/request-otp", requestOTP);

// Verify OTP
router.post("/verify-otp", verifyOTP);

module.exports = router;
