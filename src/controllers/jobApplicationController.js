const Job = require("../models/jobPostModel");
const Recruiter = require("../models/recruiterRegister");
const JobApplication = require("../models/JobApplicationModel");
const { model } = require("mongoose");

const getjobbyindustrytype = async (req, res) => {
  try {
    const { industryid } = req.params;
    const {
      studentId,
      companystate,
      companycity,
      studentqualification,
      fieldofstudy,
    } = req.body;

    if (!industryid) {
      return res.status(400).json({ message: "industryid is required" });
    }

    // Build dynamic filter - only add non-empty values
    const filter = { industry: industryid };
    if (companystate && companystate.trim() !== "")
      filter.companystate = companystate;
    if (companycity && companycity.trim() !== "")
      filter.companycity = companycity;
    if (studentqualification && studentqualification.trim() !== "")
      filter.studentqualification = studentqualification;
    if (fieldofstudy && fieldofstudy.trim() !== "")
      filter.fieldofstudy = fieldofstudy;

    console.log("🔍 Filter criteria (jobApplicationController):", filter);
    console.log("📦 Request body:", req.body);

    // Find jobs by filter
    const jobs = await Job.find(filter)
      .populate("recruiter", "name email")
      .populate("industry", "name");

    console.log("✅ Found jobs:", jobs.length);

    // Check if filters were applied
    const hasFilters =
      companystate || companycity || studentqualification || fieldofstudy;

    if (!jobs || jobs.length === 0) {
      if (hasFilters) {
        // If filters were applied but no results, return empty array
        return res.json({
          message: "No jobs match the selected filters",
          count: 0,
          jobs: [],
        });
      } else {
        // If no filters and no jobs, return 404
        return res
          .status(404)
          .json({ message: "No jobs found for this industry" });
      }
    }

    // If no studentId, skip applied-check logic
    if (!studentId) {
      return res.json({
        message: hasFilters
          ? "Jobs fetched successfully (filtered)"
          : "Jobs fetched successfully (no filter)",
        count: jobs.length,
        jobs,
      });
    }

    // If studentId exists, check applied status
    const jobsWithAppliedStatus = await Promise.all(
      jobs.map(async (job) => {
        const existingApplication = await JobApplication.findOne({
          job: job._id,
          student: studentId,
        });

        return {
          ...job.toObject(),
          applied: !!existingApplication,
        };
      })
    );

    res.json({
      message: hasFilters
        ? "Jobs fetched successfully (filtered with student status)"
        : "Jobs fetched successfully (with student status)",
      count: jobsWithAppliedStatus.length,
      jobs: jobsWithAppliedStatus,
    });
  } catch (error) {
    console.error("Error fetching jobs by industry:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getjobbyindustrytype,
};
