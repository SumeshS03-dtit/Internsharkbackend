const express = require("express");
const {
  registerRecriter,
  getRecruiterById,
  getAllRecruiters,
  updaterecruiterdetail,
} = require("../controllers/recruiterRegisterController");
const { recAuth } = require("../middlewares/recruiterprotect");
const upload = require("../middlewares/upload");

const router = express.Router();

//recruiter register with documents

router.post(
  "/recruiterregister",
  upload.fields([
    { name: "reccompanydocument", maxCount: 1 },
    { name: "reccompanylogo", maxCount: 1 },
  ]),
  registerRecriter
);

// Get all recruiters (protected)
router.get("/getallrecruiter", recAuth, getAllRecruiters);

// Get recruiter by ID (protected) - using body
router.post("/getrecruiterbyid", recAuth, getRecruiterById);

//update the recruiter detail
router.put(
  "/recruiterregisterupdate",
  upload.fields([
    { name: "reccompanydocument", maxCount: 1 },
    { name: "reccompanylogo", maxCount: 1 },
  ]),
  recAuth,
  updaterecruiterdetail
);

module.exports = router;
