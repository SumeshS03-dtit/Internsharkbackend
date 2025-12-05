const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const fs = require("fs-extra");

const studentRoutes = require("./routes/studentRegisterRoute");
const emailVerificationRoutes = require("./routes/emailVerificationRoute");
const recruiterRoutes = require("./routes/recruiterRegisterRoute");
const industryType = require("./routes/industryTypeRoute");
const studentLogin = require("./routes/studentLoginRoute");
const recruiterjob = require("./routes/recruiterJobPostRoute");
const postedjob = require("./routes/postedJobDetailRoute");
const migrationRoutes = require("./routes/migrationRoute");
const adminRoutes = require("./routes/adminRoute");
const contactRoutes = require("./routes/contactRoute");
const collegeRoutes = require("./routes/collegeRoute");
const resumeRoutes = require("./routes/resumeRoute");
const syllabusRoutes = require("./routes/syllabusRoute");
const syllabusRoutesText = require("./routes/syllabusRoutesForText");
const studentOtpVerifyRoute = require("./routes/studentOtpVerifyRoute");

dotenv.config(); // load .env variables

const app = express();

// ✅ Enable CORS before routes
// app.use(
//   cors({
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//     credentials: true,
//   })
// );
// app.use(
//   cors({
//     origin: function (origin, callback) {
//       const allowedOrigins = [
//         "http://localhost:3000",
//         "https://tsitfilemanager.in",
//         "https://internshark.tsitcloud.com",
//       ];

//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, true);
//       } else {
//         console.log("❌ Blocked by CORS:", origin);
//         callback(new Error("Not allowed by CORS"));
//       }
//     },
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//     credentials: true,
//   })
// );

// ✅ Handle preflight requests globally
// app.options("/*", cors());
app.use(cors());
// app.use(cors({ origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] }));

const OUTPUT_DIR = "./uploads";
fs.ensureDirSync(OUTPUT_DIR);
app.use("/uploads", express.static(OUTPUT_DIR));
app.use("/generated", express.static("generated"));

// Fix JSON parsing only for syllabus route
app.use("/api/syllabus", (req, res, next) => {
  if (req.headers["content-type"]?.includes("application/json")) {
    let raw = "";
    req.on("data", (chunk) => raw += chunk.toString());
    req.on("end", () => {
      if (raw) {
        raw = raw.replace(/\u00A0/g, " "); // remove NBSP characters
        try {
          req.body = JSON.parse(raw);
        } catch {
          return res.status(400).json({
            message: "Invalid JSON format",
            error: "SyntaxError",
          });
        }
      }
      next();
    });
  } else {
    next();
  }
});
app.use("/api/syllabus", syllabusRoutes); // syllabus generation routes

// Middleware to parse JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 
// ✅ Register routes
app.use("/api/student", studentRoutes); // student routes
app.use("/api/email", emailVerificationRoutes); // email verification routes
app.use("/api/recruiter", recruiterRoutes); // recruiter routes
app.use("/api/admin", adminRoutes); // admin routes
app.use("/api/industry", industryType); //industry type
app.use("/api/stulogin", studentLogin); //registerstudentlogin
app.use("/api/jobpost", recruiterjob); //recruiterjobpost
app.use("/api/getjob", postedjob); //
app.use("/api/migration", migrationRoutes); // migration routes
app.use("/api/contact", contactRoutes); // contact form routes
app.use("/api", collegeRoutes); // college routes
app.use("/api/resume", resumeRoutes); // resume analysis routes
app.use("/api/syllabustext", syllabusRoutesText); // syllabus generation routes for text
app.use("/api/student-otp", studentOtpVerifyRoute); // student OTP verify routes


// Test Route
app.get("/", (req, res) => {
  res.send("API is running...");
});

app.get("/test", (req, res) => res.send("Server is working"));

// Error handling middleware for multer and other errors
app.use((error, req, res, next) => {
  console.error("Global error handler:", error);

  if (error.message) {
    return res.status(400).json({
      message: error.message,
      error: error.name,
    });
  }

  res.status(500).json({
    message: "Internal server error",
    error: error.toString(),
  });
});

module.exports = app;
