const jwt = require("jsonwebtoken");
const Student = require("../models/studentregister");

const studauth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Find student by ID from token
    const student = await Student.findById(decoded.id).select("-password");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // ✅ Attach student data to req
    req.student = student;

    next(); // continue to controller
  } catch (err) {
    console.error("Auth Error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = { studauth };
