const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studprofile: { type: String }, // profile image URL
    studname: { type: String},
    studgender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    studdob: { type: Date },
    studemail: { type: String,  unique: true },
    studmobileno: { type: String, required: true, unique: true },
    studentaddress: { type: String },

    studentdegree: { type: String },
    studentfieldofstudy: { type: String},
    studentcollegename: { type: String},
    studcollegestartyear: { type: Number},
    studcollegeendyear: { type: Number },
    studcollegelocation: { type: String },

    studhighschollname: { type: String},
    studhighschoolpercentage: { type: Number },
    studhighschoollocation: { type: String },

    studentsecondaryschoolname: { type: String},
    studentsecondaryschoolpercentage: { type: Number },
    studsecondaryschoollocation: { type: String },

    studprogramminglang: { type: String},
    studprojectname: { type: String },
    studprojectdecription: { type: String },

    studentcertificate: { type: String }, // file URL
    studentresume: { type: String}, // file URL
    studentcoverletter: { type: String }, // file URL
    studentAdhar: { 
      type: [String],
      default: [],
    }, // array of file URLs
    studentId: { 
      type: [String],
      default: [],
    }, // array of file URLs

  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Student", studentSchema);
