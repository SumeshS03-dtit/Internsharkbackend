const mongoose = require("mongoose");

const industrySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g. IT, Transport, Banking
});

module.exports = mongoose.model("Industry", industrySchema);
