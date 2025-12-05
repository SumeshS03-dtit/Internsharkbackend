const express = require("express");
const { getStudentById,registerStudent,updateStudentById, getStudents,checkStudentRecruiterExistence,registerStudentMinimal } = require("../controllers/studentregistercontroller");
const { studauth } = require("../middlewares/studentprotect");
const { recAuth } = require("../middlewares/recruiterprotect")
const upload = require("../middlewares/upload");


const router = express.Router();

// Private route
router.post("/getById",getStudentById);
// Upload multiple files (profile image, certificate, resume, cover letter)
router.post(
  "/studregister",
  upload.fields([
    { name: "studprofile", maxCount: 1 },
    { name: "studentcertificate", maxCount: 1 },
    { name: "studentresume", maxCount: 1 },
    { name: "studentcoverletter", maxCount: 1 },
    { name: "studentAdhar", maxCount: 2 },
    { name: "studentId", maxCount: 2 },
  ]),
  registerStudent
);
// ✏️ Update existing student details (with optional files)
router.put(
  "/studregisterupdate",
  studauth,
  upload.fields([
    { name: "studprofile", maxCount: 1 },
    { name: "studentcertificate", maxCount: 1 },
    { name: "studentresume", maxCount: 1 },
    { name: "studentcoverletter", maxCount: 1 },
  ]),
  updateStudentById
);

//get all registered students detail
router.get(
  "/getallstudentdetail",recAuth,getStudents
);

router.post(
  "/checkExistence",
  checkStudentRecruiterExistence
);
router.post(
  "/minimalregister",
  registerStudentMinimal
);

module.exports = router;
