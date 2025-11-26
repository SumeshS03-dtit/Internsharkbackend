const express = require("express");
const router = express.Router();
const {
  adminLogin,
  getDashboardStats,
  getAllStudents,
  getAllRecruiters,
  getAllJobs,
  getAllApplications,
  updateStudentStatus,
  updateRecruiterStatus,
  updateJobStatus,
  updateApplicationStatus,
} = require("../controllers/adminController");
const { adminAuth } = require("../middlewares/adminAuth");

// Admin authentication
router.post("/login", adminLogin);

// Dashboard
router.get("/dashboard/stats", adminAuth, getDashboardStats);

// Students management
router.get("/students", adminAuth, getAllStudents);
router.put("/students/:id/status", adminAuth, updateStudentStatus);

// Recruiters management
router.get("/recruiters", adminAuth, getAllRecruiters);
router.put("/recruiters/:id/status", adminAuth, updateRecruiterStatus);

// Jobs management
router.get("/jobs", adminAuth, getAllJobs);
router.put("/jobs/:id/status", adminAuth, updateJobStatus);

// Applications management
router.get("/applications", adminAuth, getAllApplications);
router.put("/applications/:id/status", adminAuth, updateApplicationStatus);

module.exports = router;
