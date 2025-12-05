const { ai } = require("../services/aiServiceForText");
const extractJSON = require("../utilis/extractJSON");
const parseMonths = require("../utilis/parseMonths");

const topicsPerWeek = 15;

exports.generateSyllabus = async (req, res) => {
  try {
    const { role, skill, internshipmonth } = req.body;

    // Convert internship month to number (1–12)
    const months = parseMonths(internshipmonth);
    const totalWeeks = months * 4;

    const output = {
      success: true,
      role,
      skill,
      months,
      total_weeks: totalWeeks,
      difficulty: "Hard",
      data: []
    };

    for (let w = 1; w <= totalWeeks; w++) {
      const start = (w - 1) * topicsPerWeek + 1;

      // ——————— 🔥 Dynamic Prompt ———————
      const prompt = `
YOU MUST OUTPUT VALID JSON ONLY.
NEVER output markdown.
NEVER output \`\`\`.
NEVER output raw newlines inside JSON strings.
USE \\n for line breaks.
ESCAPE quotes as \\".
EVERY VALUE must be on a single physical line.

IMPORTANT RULE:
All explanations, topics, code examples, and MCQs MUST be based on this skill: "${skill}".

FORMAT OUTPUT EXACTLY LIKE THIS:
{
  "week": ${w},
  "topics": [
    {
      "title": "Topic ${start} Title",
      "explanation": "5–7 advanced technical paragraphs about ${skill}, separated by \\n\\n.",
      "code_examples": [
        "Advanced ${skill} code example 1",
        "Advanced ${skill} code example 2",
        "Advanced ${skill} code example 3"
      ],
      "mcqs": [
        {
          "question": "Hard ${skill}-focused MCQ",
          "options": { "A": "", "B": "", "C": "", "D": "" }
        },
        {
          "question": "Architecture-level MCQ for ${skill}",
          "options": { "A": "", "B": "", "C": "", "D": "" }
        }
      ],
      "homework": [
        "Task 1 on ${skill}",
        "Task 2 on ${skill}",
        "Task 3 on ${skill}",
        "Task 4 on ${skill}",
        "Task 5 on ${skill}"
      ]
    }
  ]
}
RETURN ONLY JSON.`.trim();


      // ——————— 🤖 AI Call ———————
      let raw = await ai(prompt);

      // ——————— JSON Extraction ———————
      const parsed = extractJSON(raw);

      if (parsed) {
        output.data.push(parsed);
      } else {
        output.data.push({
          week: w,
          error: "AI JSON parsing failed",
          raw,
        });
      }
    }

    // ——————— 📌 Send Response ———————
    return res.status(200).json(output);

  } catch (error) {
    console.error("Syllabus Generation Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
