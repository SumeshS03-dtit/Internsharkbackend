const express = require("express");
const router = express.Router();
const {
  migrateFieldOfStudy,
  updateJobFieldOfStudy,
} = require("../controllers/migrationController");

// Migration endpoint - run once to migrate existing data
router.post("/migrate-field-of-study", migrateFieldOfStudy);

// Manual update endpoint for specific job
router.put("/update-field-of-study/:jobId", updateJobFieldOfStudy);

module.exports = router;
