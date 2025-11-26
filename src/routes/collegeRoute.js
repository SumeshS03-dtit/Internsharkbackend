const express = require("express");
const router = express.Router();
const {
  getAllColleges,
  addCollege,
  initializeColleges,
} = require("../controllers/collegeController");

// Get all colleges
router.get("/colleges", getAllColleges);

// Add new college
router.post("/colleges", addCollege);

// Initialize default colleges (admin only)
router.post("/colleges/initialize", initializeColleges);

module.exports = router;
