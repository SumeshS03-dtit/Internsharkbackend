const generateToken = require("../utilis/generateToken");
const { sendOTPSMS } = require("../utilis/sendSMS");
const StudentMobileOtp = require("../models/mobileOTPModel");


// Generate 4-digit OTP
const makeOtp = () => String(Math.floor(1000 + Math.random() * 9000));

const sentOTP = async (req, res) => {
  try {
    const { mobile } = req.body;

    // 1️⃣ Validate mobile input
    if (!mobile) {
      return res.status(400).json({ message: "Mobile number is required" });
    }

    // 2️⃣ Create OTP + expiry
    const otp = makeOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // 3️⃣ Save OTP to Student OTP collection (NO USER CHECK)
    await StudentMobileOtp.findOneAndUpdate(
      { mobile },
      { otp, expiresAt, verified: false },
      { upsert: true, new: true }
    );

    console.log(`🔄 Sending OTP to ${mobile} via MSG91...`);

    // 4️⃣ Send SMS using MSG91
    const smsResult = await sendOTPSMS(mobile, otp, "Student");

    // 5️⃣ SMS sent successfully
    if (smsResult.success) {
      console.log(`✅ OTP sent successfully to ${mobile}`);
      return res.status(200).json({
        message: "OTP sent successfully",
        userType: "student",
        ...(process.env.NODE_ENV === "development" && { otp }),
      });
    }

    // 6️⃣ If SMS failed → delete OTP
    console.error(`❌ SMS failed for ${mobile}:`, smsResult.error);

    await StudentMobileOtp.deleteOne({ mobile });

    return res.status(500).json({
      message: "Failed to send OTP",
      error: smsResult.error,
      details: "Check MSG91 configuration",
    });

  } catch (error) {
    console.error(`❌ Server Error: ${error.message}`);
    return res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};




//verify mobile OTP

const verifyMobileOTP = async (req, res) => {
  try {
    const { mobileNumber, otp } = req.body;
    const record = await StudentMobileOtp.findOne({ mobileNumber });

    if (!record) {
      return res.status(400).json({ message: "OTP not requested" });
    }
    if (record.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }
    record.verified = true;
    await record.save();
    res.status(200).json({ message: "Mobile number verified successfully", mobileVerified: true });
    } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
    }
};

module.exports = { verifyMobileOTP,sentOTP };