const mongoose = require("mongoose");

const studentMobileVerifySchema = new mongoose.Schema({
    mobileNumber: { type: String, required: true, unique: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    isVerified: { type: Boolean, default: false },
});

const StudentMobileVerify = mongoose.model("StudentMobileVerify", studentMobileVerifySchema);

module.exports = StudentMobileVerify;