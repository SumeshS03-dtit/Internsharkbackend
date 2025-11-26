const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const JobApplication = require("../models/JobApplicationModel");
const Student = require("../models/studentregister");
const Recruiter = require("../models/recruiterRegister");
const Job = require("../models/jobPostModel");
const {
  sendApplicationStatusUpdateToStudent,
} = require("../utilis/applicationEmailService");

// Admin credentials (in production, store in database)
const ADMIN_CREDENTIALS = {
  email: "admin@internsharks.com",
  password: "admin123",
  name: "Admin User",
};

// Admin login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if admin credentials match
    if (
      email !== ADMIN_CREDENTIALS.email ||
      password !== ADMIN_CREDENTIALS.password
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: "admin",
        email: ADMIN_CREDENTIALS.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        email: ADMIN_CREDENTIALS.email,
        name: ADMIN_CREDENTIALS.name,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    console.log("📊 Fetching dashboard stats...");
    const totalStudents = await Student.countDocuments();
    const totalRecruiters = await Recruiter.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await JobApplication.countDocuments();
    console.log(
      `Stats: Students=${totalStudents}, Recruiters=${totalRecruiters}, Jobs=${totalJobs}, Applications=${totalApplications}`
    );

    const stats = {
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
    };

    // Get recent activities
    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select("studname createdAt");
    const recentJobs = await Job.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select("title companyname createdAt");
    const recentApplications = await JobApplication.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate("student", "studname")
      .select("createdAt");

    const activities = [
      ...recentStudents.map((s) => ({
        activity: "New student registered",
        user: s.studname,
        time: s.createdAt,
        type: "registration",
      })),
      ...recentJobs.map((j) => ({
        activity: "Job posted",
        user: j.companyname,
        time: j.createdAt,
        type: "job",
      })),
      ...recentApplications.map((a) => ({
        activity: "Application submitted",
        user: a.student?.studname || "Unknown",
        time: a.createdAt,
        type: "application",
      })),
    ]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 10);

    res.status(200).json({
      success: true,
      data: {
        stats,
        recentActivities: activities,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get all students
const getAllStudents = async (req, res) => {
  try {
    console.log("👨‍🎓 Fetching students from database...");
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { studname: { $regex: search, $options: "i" } },
            { studemail: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const students = await Student.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select(
        "studname studemail studmobileno studentcollegename studentdegree studprogramminglang createdAt"
      );

    const total = await Student.countDocuments(query);
    console.log(`Found ${students.length} students out of ${total} total`);

    res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total,
        },
      },
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get all recruiters
const getAllRecruiters = async (req, res) => {
  try {
    console.log("🏢 Fetching recruiters from database...");
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { reccompanyname: { $regex: search, $options: "i" } },
            { recname: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const recruiters = await Recruiter.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select(
        "reccompanyname recname reccompanyemail recmobileno reccompanyaddress reccompanysize createdAt"
      );

    const total = await Recruiter.countDocuments(query);
    console.log(`Found ${recruiters.length} recruiters out of ${total} total`);

    res.status(200).json({
      success: true,
      data: {
        recruiters,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total,
        },
      },
    });
  } catch (error) {
    console.error("Get recruiters error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get all jobs
const getAllJobs = async (req, res) => {
  try {
    console.log("💼 Fetching jobs from database...");
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { title: { $regex: search, $options: "i" } },
            { companyname: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select(
        "title companyname companycity companystate roletype internshipduration internshipstipend createdAt"
      );

    const total = await Job.countDocuments(query);
    console.log(`Found ${jobs.length} jobs out of ${total} total`);

    res.status(200).json({
      success: true,
      data: {
        jobs,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total,
        },
      },
    });
  } catch (error) {
    console.error("Get jobs error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get all applications
const getAllApplications = async (req, res) => {
  try {
    console.log("📝 Fetching applications from database...");
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = {};

    const applications = await JobApplication.find(query)
      .populate("student", "studname studemail studentresume")
      .populate("job", "title companyname")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    console.log(`Found ${applications.length} applications`);

    // Filter by search after population
    let filteredApplications = applications;
    if (search) {
      filteredApplications = applications.filter(
        (app) =>
          app.student?.studname?.toLowerCase().includes(search.toLowerCase()) ||
          app.job?.recjobposition?.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = await JobApplication.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications: filteredApplications,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total,
        },
      },
    });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Placeholder functions for status updates
const updateStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    res.status(200).json({
      success: true,
      message: "Student status updated successfully",
    });
  } catch (error) {
    console.error("Update student status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const updateRecruiterStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    res.status(200).json({
      success: true,
      message: "Recruiter status updated successfully",
    });
  } catch (error) {
    console.error("Update recruiter status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const updateJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    res.status(200).json({
      success: true,
      message: "Job status updated successfully",
    });
  } catch (error) {
    console.error("Update job status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ["Applied", "Shortlisted", "Rejected", "Selected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    // Find and update application with populated data
    const application = await JobApplication.findById(id)
      .populate("student")
      .populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const oldStatus = application.status;
    application.status = status;
    await application.save();

    // Send email notification to student if status changed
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
          `📧 Admin status update email sent to student: ${application.student.studemail}`
        );
      } catch (emailError) {
        console.error(
          "Failed to send admin status update email to student:",
          emailError
        );
        // Don't fail the status update if email fails
      }
    }

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application,
    });
  } catch (error) {
    console.error("Update application status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = {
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
};
