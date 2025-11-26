const Student = require("../models/studentregister");
const Recruiter = require("../models/recruiterRegister");
const StudentMobileOtp = require("../models/mobileOTPModel");
const RecruiterMobileOtp = require("../models/recruiterMobileOTPModel");
const generateToken = require("../utilis/generateToken");
const { sendOTPSMS } = require("../utilis/sendSMS");

// Helper to generate 4-digit OTP (as required by MSG91)
const makeOtp = () => String(Math.floor(1000 + Math.random() * 9000));

/* Step 1: Request OTP */
const requestMobileOtp = async (req, res) => {
  try {
    const { mobile, userType } = req.body; // userType: 'student' or 'recruiter'
    if (!mobile)
      return res.status(400).json({ message: "Mobile number is required" });

    // Check if mobile is registered (check both student and recruiter)
    let user = null;
    let userName = "User";
    let foundUserType = userType;

    if (userType === "student" || !userType) {
      user = await Student.findOne({ studmobileno: mobile });
      if (user) {
        userName = user.studname || "Student";
        foundUserType = "student";
      }
    }

    if (!user && (userType === "recruiter" || !userType)) {
      user = await Recruiter.findOne({ recmobileno: mobile });
      if (user) {
        userName = user.recname || "Recruiter";
        foundUserType = "recruiter";
      }
    }

    if (!user) {
      return res.status(404).json({ message: "Mobile number not registered" });
    }

    const otp = makeOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Select appropriate OTP model based on user type
    const MobileOtpModel =
      foundUserType === "recruiter" ? RecruiterMobileOtp : StudentMobileOtp;

    // Save OTP to appropriate database collection
    await MobileOtpModel.findOneAndUpdate(
      { mobile },
      { otp, expiresAt, verified: false },
      { upsert: true, new: true }
    );

    // Send OTP via SMS using MSG91
    console.log(`🔄 Attempting to send OTP to ${mobile} via MSG91...`);
    const smsResult = await sendOTPSMS(mobile, otp, userName);

    if (smsResult.success) {
      console.log(`✅ OTP sent successfully to ${mobile}`);
      res.status(200).json({
        message: "OTP sent successfully to your mobile",
        userType: foundUserType,
        // Remove OTP from response in production
        ...(process.env.NODE_ENV === "development" && { otp }), // Only show OTP in dev mode
      });
    } else {
      // If SMS fails, return error and don't allow login
      console.error(`❌ SMS sending failed for ${mobile}:`, smsResult.error);

      // Delete the OTP from appropriate database since SMS failed
      await MobileOtpModel.deleteOne({ mobile });
      console.log(`🗑️ OTP deleted from database due to SMS failure`);

      return res.status(500).json({
        message: smsResult.message || "Failed to send OTP via SMS",
        error: smsResult.error,
        details:
          "Please check MSG91 configuration (Auth Key, Template ID, Sender ID)",
      });
    }
  } catch (err) {
    console.error("Error in requestMobileOtp:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

/* Step 2: Verify OTP */
const verifyMobileOtp = async (req, res) => {
  try {
    const { mobile, otp, userType } = req.body;
    if (!mobile || !otp)
      return res.status(400).json({ message: "Mobile and OTP required" });

    // Try to find OTP in appropriate collection
    let record = null;
    let foundInCollection = null;

    if (userType === "recruiter") {
      record = await RecruiterMobileOtp.findOne({ mobile });
      foundInCollection = "recruiter";
    } else if (userType === "student") {
      record = await StudentMobileOtp.findOne({ mobile });
      foundInCollection = "student";
    } else {
      // Try both collections for backward compatibility
      record = await StudentMobileOtp.findOne({ mobile });
      if (record) {
        foundInCollection = "student";
      } else {
        record = await RecruiterMobileOtp.findOne({ mobile });
        foundInCollection = "recruiter";
      }
    }

    if (!record) return res.status(400).json({ message: "OTP not requested" });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });
    if (record.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });

    record.verified = true;
    await record.save();

    res.status(200).json({
      message: "Mobile verified",
      userType: foundInCollection,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* Step 3: Login with mobile */

const loginWithMobile = async (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile) return res.status(400).json({ message: "Mobile required" });

    // 1️⃣ Check if mobile belongs to Student
    const student = await Student.findOne({ studmobileno: mobile });
    if (student) {
      const dummyOtp = Math.floor(100000 + Math.random() * 900000);
      console.log(`Dummy OTP for Student ${mobile}: ${dummyOtp}`);

      const studtoken = generateToken(student._id);

      return res.json({
        message: "Student login successful with dummy OTP",
        student: {
          id: student._id,
          studname: student.studname,
          studmobileno: student.studmobileno,
        },
        studtoken,
      });
    }

    // 2️⃣ If not student, check in Recruiter
    const recruiter = await Recruiter.findOne({ recmobileno: mobile });
    if (recruiter) {
      const dummyOtp = Math.floor(100000 + Math.random() * 900000);
      console.log(`Dummy OTP for Recruiter ${mobile}: ${dummyOtp}`);

      const rectoken = generateToken(recruiter._id);

      return res.json({
        message: "Recruiter login successful with dummy OTP",
        recruiter: {
          id: recruiter._id,
          recname: recruiter.recname,
          recmobileno: recruiter.recmobileno,
        },
        rectoken,
      });
    }

    // 3️⃣ If not found in either
    return res
      .status(404)
      .json({ message: "Mobile not registered as Student or Recruiter" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { requestMobileOtp, verifyMobileOtp, loginWithMobile };
