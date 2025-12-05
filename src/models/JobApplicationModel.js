const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
{
job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
recruiter: {type: mongoose.Schema.Types.ObjectId, ref: "Recruiter", required: true},
status: {
type: String,
enum: ["Applied", "Shortlisted", "Rejected", "Selected"],
default: "Applied",
},
selectedAt: { type: Date },
currentWeek: { type: Number, default: 0 }
},
{ timestamps: true }
);

// Prevent duplicate applications: a student can apply to a job only once
jobApplicationSchema.index({ job: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
