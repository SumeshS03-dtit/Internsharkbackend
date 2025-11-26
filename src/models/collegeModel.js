const mongoose = require("mongoose");

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    addedBy: {
      type: String,
      default: "system", // "system" for predefined, "user" for user-added
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for faster searches
collegeSchema.index({ name: 1 });
collegeSchema.index({ isActive: 1 });

module.exports = mongoose.model("College", collegeSchema);
