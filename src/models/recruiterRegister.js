const mongoose = require("mongoose");

const recruiterSchema = new mongoose.Schema(
  {
    //recruiter details
    recname: { type: String, required: true },
    recgender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true,
    },
    recdob: { type: Date },
    recemail: { type: String, required: true, unique: true },
    recmobileno: { type: String, required: true, unique: true },
    recsecondarymobileno: {
      type: String,
      sparse: true, // This allows multiple null/undefined values
      validate: {
        validator: function (value) {
          // If value is empty, null, or undefined, it's valid
          if (!value || value.trim() === "") return true;
          // ensure secondary mobile is not the same as primary
          return value !== this.recmobileno;
        },
        message:
          "Secondary mobile number must be different from primary mobile number",
      },
    },
    recaddress: { type: String },
    recdesignation: { type: String, required: true },

    //company details
    reccompanyname: { type: String, required: true },
    reccompanywebsite: { type: String, required: true },
    reccompanysize: { type: String },
    reccompanyaddress: { type: String, required: true },
    reccompanypincode: { type: String },
    reccompanyemail: { type: String, required: true },
    reccompanyindustrytype: {
      type: mongoose.Schema.Types.ObjectId, // Store Industry ID
      ref: "Industry", // Reference Industry collection
      required: true,
    },
    reccompanydocumenttype: { type: String },
    reccompanydescription: { type: String, required: true },
    reccompanycontactno: { type: String, required: true },
    reccompanydocument: { type: String }, // file URL
    // companyIncorporationCertificate: { type: String }, // file URL
    reccompanylogo: { type: String, required: true }, // company logo URL
  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Recruiter", recruiterSchema);
