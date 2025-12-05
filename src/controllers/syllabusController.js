const fs = require("fs-extra");
const path = require("path");
const {
  getTopicsPerWeek,
  difficultyText,
  parseMonths,
  cleanAI,
} = require("../utilis/generatePdf");
const { ai } = require("../services/aiservice");
const { createPDF } = require("../services/pdfsyllabus");
const CoursePdf = require("../models/coursePdfModel");

const OUTPUT_DIR = "./generated";

async function generateSyllabus(req, res) {
  try {
    const { role, skill, internshipmonth, recid } = req.body;

    console.log("Received Data:", req, res);

    // Convert to pure number safely
    if (typeof internshipmonth === "string") {
      internshipmonth = internshipmonth.replace(/[^\d]/g, ""); // remove invisible characters & letters
    }
    const subject = role;
    const months = Number(internshipmonth);
    const level = "Entry Level";

    const totalWeeks = months * 4;
    const topicsPerWeek = getTopicsPerWeek(level);
    const diff = difficultyText(level);

    let links = [];

    for (let w = 1; w <= totalWeeks; w++) {
      const start = (w - 1) * topicsPerWeek + 1;
      const end = w * topicsPerWeek;

      const prompt = `
Create Week ${w} Syllabus for a ${role} Internship.
Skills to cover: ${skill}
Level: ${level}
Difficulty: ${diff.name} — ${diff.desc}

Generate exactly ${topicsPerWeek} topics (Topic ${start} to Topic ${end}).

FORMAT:
Topic {n}: Title

Explanation:
1–2 paragraphs, ${diff.name.toLowerCase()} difficulty

Code Example:
Plain text runnable code related to ${skill}

MCQs:
1. Question
   A) Option
   B) Option
   C) Option
   D) Option
2. Question
   A) Option
   B) Option
   C) Option
   D) Option

Homework:
1. Task
2. Task
3. Task
4. Task
5. Task
`;

      const aiText = await ai(prompt);
      const pdfText = `Week ${w}\n\n${aiText}`;
      // added the provider recruiter id in generated folder path
      const recruiterFolder = path.join(OUTPUT_DIR, recid);
      if (!fs.existsSync(recruiterFolder)) {
        fs.mkdirSync(recruiterFolder, { recursive: true });
      }

      const fileName = `${role.replace(/[^A-Za-z0-9]/g, "_")}_Week_${w}.pdf`;
      const filePath = path.join(recruiterFolder, fileName);

      await createPDF(
        filePath,
        `${role} - ${skill}`,
        `${months} Month Internship (${level})`,
        pdfText
      );

      const link = `${req.protocol}://${req.get("host")}/generated/${recid}/${fileName}`;
      links.push(link);
    }

    // ⬇ Save the syllabus record in DB
    const savedPdf = await CoursePdf.create({
      coursePdf: links,
    });

    return res.json({
      success: true,
      id: savedPdf._id,
      download_links: links,
    });
  } catch (error) {
    console.error("Syllabus Generation Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = { generateSyllabus };
