const mongoose = require("mongoose");

const recruiterMobileOtpSchema = new mongoose.Schema(
  {
    mobile: { type: String, required: true, unique: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RecruiterMobileOtp", recruiterMobileOtpSchema);
