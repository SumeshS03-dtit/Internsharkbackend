const express = require("express");
const upload = require("../middlewares/upload");
const { analyzeResume } = require("../controllers/resumeController");

const router = express.Router();

// upload + endpoint
router.post("/analyze", upload.single("resume"), analyzeResume);

module.exports = router;
