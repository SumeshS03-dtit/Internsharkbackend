const jwt = require("jsonwebtoken");
const Recruiter = require("../models/recruiterRegister");

const recAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Bearer token
    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const recruiter = await Recruiter.findById(decoded.id);
    if (!recruiter) {
      return res.status(401).json({ message: "Recruiter not found" });
    }

    req.recruiter = recruiter; // ✅ attach recruiter to request
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized", error: error.message });
  }
};

module.exports = { recAuth };
