const express = require("express");
const router = express.Router();
const { getjobbyindustrytype } = require("../controllers/jobApplicationController");
const { applyToJob, getJobApplicationsforrecruiter, getRecruiterApplications, getStudentApplications, updateApplicationStatus } = require("../controllers/applyJobController");

router.post("/industry/:industryid", getjobbyindustrytype);
router.post("/jobs/apply", applyToJob);
router.get("/jobs/:jobId", getJobApplicationsforrecruiter)
router.get("/recruiter/:recruiterId", getRecruiterApplications)
router.get("/appliedjob/:studentId", getStudentApplications)
router.put("/updatejobstatus/:applicationId", updateApplicationStatus)

module.exports = router;
