const express = require("express");
const multer = require("multer");
const { generateSyllabus } = require("../controllers/syllabusController");

const router = express.Router();
const upload = multer();

router.post("/generate", upload.none(), generateSyllabus);

module.exports = router;
