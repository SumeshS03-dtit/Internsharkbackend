const mongoose = require("mongoose");

const studentEmailVerificationSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  isVerified: { type: Boolean, default: false },
});

module.exports = mongoose.model("StudentEmailVerification", studentEmailVerificationSchema);