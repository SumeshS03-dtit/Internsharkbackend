const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studprofile: { type: String }, // profile image URL
    studname: { type: String, required: true },
    studgender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },
    studdob: { type: Date, required: true },
    studemail: { type: String, required: true, unique: true },
    studmobileno: { type: String, required: true, unique: true },
    studentaddress: { type: String },

    studentdegree: { type: String, required: true },
    studentfieldofstudy: { type: String, required: true },
    studentcollegename: { type: String, required: true },
    studcollegestartyear: { type: Number, required: true },
    studcollegeendyear: { type: Number },
    studcollegelocation: { type: String },

    studhighschollname: { type: String, required: true },
    studhighschoolpercentage: { type: Number },
    studhighschoollocation: { type: String },

    studentsecondaryschoolname: { type: String, required: true },
    studentsecondaryschoolpercentage: { type: Number },
    studsecondaryschoollocation: { type: String },

    studprogramminglang: { type: String, required: true },
    studprojectname: { type: String },
    studprojectdecription: { type: String },

    studentcertificate: { type: String }, // file URL
    studentresume: { type: String, required: true }, // file URL
    studentcoverletter: { type: String }, // file URL
    studentAdhar: { 
      type: [String],
      default: [],
      required: true,
    }, // array of file URLs
    studentId: { 
      type: [String],
      default: [],
      required: true,
    }, // array of file URLs

  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Student", studentSchema);
