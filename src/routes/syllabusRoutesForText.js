const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const { generateSyllabus } = require("../controllers/syllabusControllerText");

router.post("/generate", generateSyllabus);

module.exports = router;