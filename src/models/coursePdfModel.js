const mongoose = require("mongoose");

const coursePdfSchema = new mongoose.Schema(
    {
        coursePdf: { 
            type: [String],
            default: [],
            required: true,
        }, // array of file URLs
    },
    { timestamps: true }
);
module.exports = mongoose.model("CoursePdf", coursePdfSchema);