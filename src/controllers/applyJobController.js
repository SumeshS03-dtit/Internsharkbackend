const Job = require("../models/jobPostModel");
const JobApplication = require("../models/JobApplicationModel");
const Student = require("../models/studentregister");
const Recruiter = require("../models/recruiterRegister");
const {
  sendApplicationNotificationToRecruiter,
  sendApplicationStatusUpdateToStudent,
} = require("../utilis/applicationEmailService");

//job apply
const applyToJob = async (req, res) => {
  try {
    const { jobId, studentId } = req.body; // frontend will send these in request body

    if (!jobId || !studentId) {
      return res
        .status(400)
        .json({ message: "jobId and studentId are required" });
    }

    // Check if already applied
    const existingApplication = await JobApplication.findOne({
      job: jobId,
      student: studentId,
    });

    if (existingApplication) {
      return res
        .status(400)
        .json({ message: "You already applied to this job" });
    }

    // ✅ Fetch job first
    const job = await Job.findById(jobId).populate("recruiter");
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // ✅ Fetch student details
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Create new application
    const application = new JobApplication({
      job: jobId,
      student: studentId,
      recruiter: job.recruiter._id,
      status: "Applied", // default
    });

    await application.save();

    // ✅ Send email notification to recruiter
    try {
      await sendApplicationNotificationToRecruiter(
        job.recruiter.recemail,
        student.studname,
        job.title,
        job.companyname
      );
      console.log(
        `📧 Email notification sent to recruiter: ${job.recruiter.recemail}`
      );
    } catch (emailError) {
      console.error(
        "Failed to send email notification to recruiter:",
        emailError
      );
      // Don't fail the application submission if email fails
    }

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Error applying to job:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//get student applied to the job detail
const getJobApplicationsforrecruiter = async (req, res) => {
  try {
    const { jobId } = req.params;

    // find all applications for this job
    const applications = await JobApplication.find({ job: jobId }).populate(
      "student"
    ); // 👈 fetch all student details

    if (!applications || applications.length === 0) {
      return res.status(404).json({ message: "No students have applied yet" });
    }

    res.json({
      message: "Applications fetched successfully",
      count: applications.length,
      applications,
    });
  } catch (err) {
    console.error("Error fetching applications:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//get all job posted by recruiter and applied student detail
// GET /api/recruiter/:recruiterId/applications
const getRecruiterApplications = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    // 1️⃣ Find all applications for this recruiter
    const applications = await JobApplication.find({ recruiter: recruiterId })
      .populate("student") // all student details
      .populate("job"); // only title & companyname from job

    if (!applications || applications.length === 0) {
      return res
        .status(404)
        .json({ message: "No applications found for this recruiter" });
    }

    res.json({
      message: "Recruiter applications fetched successfully",
      count: applications.length,
      applications,
    });
  } catch (err) {
    console.error("Error fetching recruiter applications:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/student/:studentId/applications
const getStudentApplications = async (req, res) => {
  try {
    const { studentId } = req.params;

    // 1️⃣ Find all applications by this student
    const applications = await JobApplication.find({ student: studentId })
      .populate("job") // get job details
      .populate("status"); //application status
    // .populate("student");   // optional: student info

    if (!applications || applications.length === 0) {
      return res
        .status(404)
        .json({ message: "No applications found for this student" });
    }

    res.json({
      message: "Student applications fetched successfully",
      count: applications.length,
      applications,
    });
  } catch (err) {
    console.error("Error fetching student applications:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//update application status by recruiter
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body; // "Shortlisted", "Rejected", or "Selected"

    // 1️⃣ Validate status
    const validStatuses = ["Applied", "Shortlisted", "Rejected", "Selected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // 2️⃣ Find and update application with populated data
    const application = await JobApplication.findById(applicationId)
      .populate("student")
      .populate("job");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const oldStatus = application.status;
    application.status = status; // update
    // ⬇ When student gets selected
    // if (status === "Selected" && oldStatus !== "Selected") {
    //   application.selectedAt = new Date();  // exact time
    //   application.currentWeek = 1;          // start Week 1
    // }

     // ⬇ Auto calculate current week every time status is updated
    // if (application.status === "Selected" && application.selectedAt) {
    //   const weeksPassed = Math.floor(
    //     (Date.now() - application.selectedAt) / (7 * 24 * 60 * 60 * 1000)
    //   ) + 1;
    //   application.currentWeek = weeksPassed;
    // }

    await application.save();

    // 3️⃣ Send email notification to student if status changed
    if (oldStatus !== status) {
      try {
        await sendApplicationStatusUpdateToStudent(
          application.student.studemail,
          application.student.studname,
          application.job.title,
          application.job.companyname,
          status
        );
        console.log(
          `📧 Status update email sent to student: ${application.student.studemail}`
        );
      } catch (emailError) {
        console.error(
          "Failed to send status update email to student:",
          emailError
        );
        // Don't fail the status update if email fails
      }
    }

    res.json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  applyToJob,
  getJobApplicationsforrecruiter,
  getRecruiterApplications,
  getStudentApplications,
  updateApplicationStatus,
};
