const Job = require("../models/jobPostModel");
const Recruiter = require("../models/recruiterRegister");
const JobApplication = require("../models/JobApplicationModel");
const CoursePdf = require("../models/coursePdfModel");

//post the new job
const recruiterJobPost = async (req, res) => {
  try {
    const files = req.files;
    const {
      recruiterId,
      companyname,
      aboutcompany,
      companywebsite,
      title,
      aboutinternship,
      coursePdf,
    } = req.body;

    // 1️⃣ Find recruiter
    const recruiter = await Recruiter.findById(recruiterId).populate(
      "reccompanyindustrytype"
    );
    if (!recruiter) {
      return res.status(404).json({ message: "Recruiter not found" });
    }
   const coursePdfDoc = await CoursePdf.findById(coursePdf);

if (!coursePdfDoc) {
  return res.status(404).json({ message: "Course PDF not found" });
}

    // 2️⃣ Create job with recruiter’s industry
    const job = new Job({
      companyname,
      aboutcompany,
      companywebsite,
      companylogo: recruiter.reccompanylogo || files?.companylogo?.[0]?.path, // Use recruiter's logo
      roletype: req.body.roletype,
      title,
      aboutinternship,
      intershipdescription: req.body.intershipdescription,
      Internshipqualification: req.body.Internshipqualification,
      studentqualification: req.body.studentqualification,
      fieldofstudy: req.body.fieldofstudy,
      requiredskills: req.body.requiredskills,
      eligibilitycriteria: req.body.eligibilitycriteria,
      companystate: req.body.companystate,
      companycity: req.body.companycity,
      locationlink: req.body.locationlink,
      internshipduration: req.body.internshipduration,
      internshipstipend: req.body.internshipstipend,
      recruiter: recruiter._id,
      industry: recruiter.reccompanyindustrytype, // ✅ Auto-linked
      coursePdf: coursePdfDoc.coursePdf,
      coursePdfId: coursePdfDoc._id,
      // coursePdf: coursePdfDoc.coursePdf   // ✔ send final PDF links array
      // coursePdf: files?.coursePdf ? files.coursePdf.map(file => file.path) : [], // array of file URLs
    });

    // 3️⃣ Save job
    const savedJob = await job.save();

    res.status(201).json({
      message: "Job posted successfully",
      job: savedJob,
    });
  } catch (error) {
    console.error("Error posting job:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//get the job posted by recruiter
const getRecruiterJobs = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    const jobs = await Job.find({ recruiter: recruiterId })
      .populate("industry", "name") // show industry name
      .sort({ createdAt: -1 }); // latest first

    res.json({
      message: "Jobs fetched successfully",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//update the job by id
const updateJobPost = async (req, res) => {
  try {
    const { jobId } = req.params;
    const files = req.files || {};
    const body = req.body || {}; // <-- avoid undefined

    // Find job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Update
    job.companyname = body.companyname || job.companyname;
    job.aboutcompany = body.aboutcompany || job.aboutcompany;
    job.companywebsite = body.companywebsite || job.companywebsite;
    // Keep existing logo, don't allow updates via job post
    job.roletype = body.roletype || job.roletype;
    job.title = body.title || job.title;
    job.aboutinternship = body.aboutinternship || job.aboutinternship;
    job.intershipdescription =
      body.intershipdescription || job.intershipdescription;
    job.Internshipqualification =
      body.Internshipqualification || job.Internshipqualification;
    job.studentqualification =
      body.studentqualification || job.studentqualification;
    job.fieldofstudy = body.fieldofstudy || job.fieldofstudy;
    job.requiredskills = body.requiredskills || job.requiredskills;
    job.eligibilitycriteria =
      body.eligibilitycriteria || job.eligibilitycriteria;
    job.companystate = body.companystate || job.companystate;
    job.companycity = body.companycity || job.companycity;
    job.locationlink = body.locationlink || job.locationlink;
    job.internshipduration = body.internshipduration || job.internshipduration;
    job.internshipstipend = body.internshipstipend || job.internshipstipend;

    const updatedJob = await job.save();

    res.json({
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    console.error("Error updating job:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ Get Job by ID
const getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { studentId } = req.query; // 👈 student ID from frontend (optional)

    if (!jobId) {
      return res.status(400).json({ message: "Job ID is required" });
    }

    // 1️⃣ Find the job and populate recruiter & industry
    const job = await Job.findById(jobId)
      .populate("recruiter", "name email")
      .populate("industry", "name");

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // 2️⃣ Find application status (if studentId given)
    let status = null;
    if (studentId) {
      const application = await JobApplication.findOne({
        job: jobId,
        student: studentId,
      });

      status = application ? application.status : null;
    }

    // 3️⃣ Send back both job details + status
    res.json({
      message: "Job fetched successfully",
      job: {
        ...job.toObject(),
        status: status, // 👈 add student's application status
      },
    });
  } catch (error) {
    console.error("Error fetching job:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// get jobs posted in specific industry
const getjobbyindustrytype = async (req, res) => {
  try {
    const { industryid } = req.params;
    const { companystate, companycity, studentqualification, fieldofstudy } =
      req.body;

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

    console.log("🔍 Filter criteria:", filter);
    console.log("📦 Request body:", req.body);

    // Find all jobs in this industry
    const jobs = await Job.find(filter)
      .populate("recruiter", "name email") // recruiter info
      .populate("industry", "name"); // industry info

    console.log("✅ Found jobs:", jobs.length);

    // Check if filters were applied
    const hasFilters =
      companystate || companycity || studentqualification || fieldofstudy;

    if (!jobs || jobs.length === 0) {
      if (hasFilters) {
        // If filters were applied but no results, return empty array with message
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

    res.json({
      message: hasFilters
        ? "Jobs fetched successfully (filtered)"
        : "Jobs fetched successfully (no filter)",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Error fetching jobs by industry:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  recruiterJobPost,
  getRecruiterJobs,
  updateJobPost,
  getJobById,
  getjobbyindustrytype,
};
