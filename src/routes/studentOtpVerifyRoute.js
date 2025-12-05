const express = require("express");
const { sentOTP,verifyMobileOTP } = require("../controllers/StudentMobileotpVerifyController");
const router = express.Router();
// Route to send OTP
router.post("/send-otp", sentOTP);
// Route to verify OTP
router.post("/verify-otp", verifyMobileOTP);
module.exports = router;