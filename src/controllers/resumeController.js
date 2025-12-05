const fs = require("fs");
const path = require("path");
const extractTextFromPdf = require("../services/pdfTextService");
const extractTextUsingOCR = require("../services/ocrTextService");
const { sendToAI } = require("../utilis/aiPrompt");

exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Resume missing" });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;

    setTimeout(() => fs.unlink(filePath, () => {}), 3600000);

    let resumeText = await extractTextFromPdf(filePath);

    if (!resumeText || resumeText.length < 20) {
      resumeText = await extractTextUsingOCR(filePath);
    }

    if (!resumeText || resumeText.length < 20) {
      return res.status(400).json({
        success: false,
        error: "Unable to extract text from this resume",
      });
    }
    

    const finalJSON = await sendToAI(resumeText, fileName);
    res.json(finalJSON);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
