const crypto = require("crypto");
const StudentEmailOtp = require("../models/studentEmailVerification");
const RecruiterEmailOtp = require("../models/recruiterEmailVerification");
const sendEmail = require("../utilis/sendEmail");
const nodeMailer = require("nodemailer");

const requestOTP = async (req, res) => {
  try {
    const { email, name, userType } = req.body; // userType: 'student' or 'recruiter'

    // ✅ Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // ✅ Determine if this is a student or recruiter
    const isRecruiter = userType === "recruiter";

    // ✅ Use appropriate model based on user type
    const EmailOtpModel = isRecruiter ? RecruiterEmailOtp : StudentEmailOtp;

    // ✅ Save or update OTP in DB
    await EmailOtpModel.findOneAndUpdate(
      { email },
      { otp, expiresAt, isVerified: false },
      { upsert: true, new: true }
    );

    // ✅ Create email subject and body based on user type
    const subject = isRecruiter
      ? "Verify Your Email for InternSharks Provider Registration – OTP Inside"
      : "Verify Your Email for InternSharks – OTP Inside";

    const userName = name || (isRecruiter ? "Provider" : "Student");

    // Plain text version
    const textBody = isRecruiter
      ? `Dear ${userName},

Welcome to InternSharks – India's Intelligent Internship Ecosystem!

To verify your email address and activate your InternSharks Provider Account, please use the One-Time Password (OTP) below:

Your OTP: ${otp}

This OTP is valid for the next 10 minutes. Please do not share it with anyone.

Once verified, you can start posting internship roles, track applicants, and access AI-driven tools to manage your internship programs efficiently.

Best regards,
Team InternSharks
Powered by DoubleTap Innovations and Technologies Pvt. Ltd.
www.internsharks.ai`
      : `Dear ${userName},

Welcome to InternSharks – India's Intelligent Internship Ecosystem!

To verify your email address, please use the One-Time Password (OTP) below:

Your OTP: ${otp}

This OTP is valid for the next 10 minutes. Please do not share it with anyone.

Once verified, you'll be able to access your personalized dashboard, build your AI resume, and start exploring internships tailored to your profile.

Best regards,
Team InternSharks
Powered by DoubleTap Innovations and Technologies Pvt. Ltd.
www.internsharks.ai`;

    // HTML version
    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .content {
      background: #f9f9f9;
      padding: 30px;
      border: 1px solid #ddd;
    }
    .otp-box {
      background: white;
      border: 2px dashed #667eea;
      padding: 20px;
      text-align: center;
      margin: 20px 0;
      border-radius: 8px;
    }
    .otp-code {
      font-size: 32px;
      font-weight: bold;
      color: #667eea;
      letter-spacing: 5px;
      font-family: 'Courier New', monospace;
    }
    .footer {
      background: #333;
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 0 0 10px 10px;
      font-size: 12px;
    }
    .footer a {
      color: #667eea;
      text-decoration: none;
    }
    .warning {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 10px;
      margin: 15px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>InternSharks</h1>
    <p>India's Intelligent Internship Ecosystem</p>
  </div>
  
  <div class="content">
    <p>Dear <strong>${userName}</strong>,</p>
    
    <p>Welcome to <strong>InternSharks</strong> – India's Intelligent Internship Ecosystem!</p>
    
    <p>${
      isRecruiter
        ? "To verify your email address and activate your InternSharks Provider Account, please use the One-Time Password (OTP) below:"
        : "To verify your email address, please use the One-Time Password (OTP) below:"
    }</p>
    
    <div class="otp-box">
      <p style="margin: 0; font-size: 14px; color: #666;">Your OTP:</p>
      <div class="otp-code">${otp}</div>
    </div>
    
    <div class="warning">
      <strong>⚠️ Important:</strong> This OTP is valid for the next <strong>10 minutes</strong>. Please do not share it with anyone.
    </div>
    
    <p>${isRecruiter ? "Once verified, you can:" : "Once verified, you'll be able to:"}</p>
    <ul>
      ${
        isRecruiter
          ? `<li>Start posting internship roles</li>
      <li>Track applicants efficiently</li>
      <li>Access AI-driven tools to manage your internship programs</li>`
          : `<li>Access your personalized dashboard</li>
      <li>Build your AI-powered resume</li>
      <li>Start exploring internships tailored to your profile</li>`
      }
    </ul>
    
    <p>Best regards,<br>
    <strong>Team InternSharks</strong></p>
  </div>
  
  <div class="footer">
    <p>Powered by <strong>DoubleTap Innovations and Technologies Pvt. Ltd.</strong></p>
    <p><a href="https://www.internsharks.ai">www.internsharks.ai</a></p>
  </div>
</body>
</html>`;

    // ✅ Send OTP email
    await sendEmail(email, subject, textBody, htmlBody);

    res.status(200).json({ message: "OTP sent to email" });
  } catch (error) {
    console.error("Error in requestOTP:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { email, otp, userType } = req.body; // Add userType to identify which collection to check

    // ✅ Determine which model to use
    // Try to find in both collections if userType not provided (backward compatibility)
    let record = null;
    let foundInCollection = null;

    if (userType === "recruiter") {
      record = await RecruiterEmailOtp.findOne({ email });
      foundInCollection = "recruiter";
    } else if (userType === "student") {
      record = await StudentEmailOtp.findOne({ email });
      foundInCollection = "student";
    } else {
      // Try both collections for backward compatibility
      record = await StudentEmailOtp.findOne({ email });
      if (record) {
        foundInCollection = "student";
      } else {
        record = await RecruiterEmailOtp.findOne({ email });
        foundInCollection = "recruiter";
      }
    }

    if (!record) return res.status(400).json({ message: "OTP not found" });
    if (record.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    // ✅ Mark email as verified
    record.isVerified = true;
    await record.save(); // save the updated record

    res.status(200).json({
      message: "Email verified successfully",
      emailVerified: true,
      userType: foundInCollection,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

module.exports = { requestOTP, verifyOTP };
