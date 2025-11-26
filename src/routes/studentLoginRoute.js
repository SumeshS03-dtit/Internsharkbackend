const express = require("express");
const { requestMobileOtp, verifyMobileOtp, loginWithMobile } = require("../controllers/studentLoginController");

const router = express.Router();

router.post("/request-mobile-otp", requestMobileOtp);
router.post("/verify-mobile-otp", verifyMobileOtp);
router.post("/login-mobile", loginWithMobile);

module.exports = router;
