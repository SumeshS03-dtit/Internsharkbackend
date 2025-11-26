const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
    },
    studentname: {
      type: String,
      required: true,
    },
    studentemail: {
      type: String,
      required: true,
    },
    jobposition: {
      type: String,
      required: true,
    },
    companyname: {
      type: String,
      required: true,
    },
    applieddate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Under Review"],
      default: "Pending",
    },
    resume: {
      type: String, // File path or URL
    },
    coverLetter: {
      type: String,
    },
    additionalDocuments: [
      {
        filename: String,
        filepath: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Create indexes for better query performance
jobApplicationSchema.index({ studentId: 1, jobId: 1 });
jobApplicationSchema.index({ status: 1 });
jobApplicationSchema.index({ applieddate: -1 });

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
