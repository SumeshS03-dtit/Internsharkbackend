const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    companyname: { type: String, required: true },
    aboutcompany: { type: String, required: true },
    companywebsite: { type: String, required: true },
    companylogo: { type: String },
    roletype: { type: String, required: true },
    title: { type: String, required: true }, // e.g. Software Engineer
    aboutinternship: { type: String, required: true },
    intershipdescription: { type: String },
    Internshipqualification: { type: String },
    studentqualification: { type: String },
    fieldofstudy: { type: String },
    requiredskills: {
      type: [String], // <-- Array of strings
    },
    eligibilitycriteria: { type: String },
    companystate: { type: String },
    companycity: { type: String },
    locationlink: { type: String },
    internshipduration: { type: String },
    internshipstipend: { type: String },

    // Link Job → Recruiter
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
    },

    // Link Job → Industry (same as recruiter’s industry)
    industry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Industry",
      required: true,
    },
    // coursePdf: { 
    //   type: [String],
    //   default: [],
    //   required: true,

    // }, // array of file URLs
    coursePdf: {
      type: [String],
      required: true,
    },
  coursePdfId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "CoursePdf",
  required: true,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
