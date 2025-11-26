const fs = require("fs");
const { extractPdfText } = require("../services/pdfService");
const { analyzeResumeAI } = require("../services/aiResumeService");
const Groq = require("groq-sdk");
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, error: "Resume missing" });

    const filePath = req.file.path;
    const fileName = req.file.originalname;

    setTimeout(() => {
      fs.unlink(filePath, (err) => {
        if (!err) {
          console.log(`Auto-deleted: ${filePath}`);
        }
      });
    }, 3600000);

    const resumeText = await extractPdfText(filePath);

    if (!resumeText || resumeText.length < 30) {
      return res
        .status(400)
        .json({ success: false, error: "Unable to extract text from resume" });
    }

    const prompt = `
You are now an **ATS Resume Analyzer System**, a highly strict, enterprise-grade resume scoring engine.  
You MUST behave like a real ATS scanner used by FAANG-level companies.

Your responsibilities:
✔ Parse the resume accurately  
✔ Detect all real sections  
✔ Score only based on evidence (no hallucination)  
✔ Generate ATS scores & grades  
✔ Produce improvement suggestions  
✔ Output ONLY clean JSON  
✔ Do NOT rewrite the resume  
✔ Do NOT include improvedResume  
✔ Do NOT add any extra fields

A section is "FOUND" when resume text contains:

• personalInfo → name, email, phone, LinkedIn, GitHub  
• summary → summary, objective, profile, about  
• experience → experience, roles, responsibilities, employment  
• education → degree, university, college, schooling  
• skills → skills, tools, programming languages, technologies  
• projects → project, built, implemented, created  
• certifications → certificate, certified, course, NPTEL, workshop  

{
  "success": true,
  "filename": "FILENAME_HERE",
  "analysis": {
    "sections": {
      "personalInfo": { "rating": 0-10, "suggestions": [] },
      "summary": { "rating": 0-10, "suggestions": [] },
      "experience": { "rating": 0-10, "suggestions": [] },
      "education": { "rating": 0-10, "suggestions": [] },
      "skills": { "rating": 0-10, "suggestions": [] },
      "projects": { "rating": 0-10, "suggestions": [] },
      "certifications": { "rating": 0-10, "suggestions": [] }
    },
    "overallScore": 0-100,
    "atsScore": 0-100,
    "grade": "A+ | A | B | C | D",
    "strengths": [],
    "improvements": []
  }
}

1. If a section does NOT exist:
   rating = 0
   suggestions = []

2. If a section exists:
   suggestions MUST contain at least 3 strong ATS improvements.

3. ATS SCORE CALCULATION must follow:

atsScore = 
  (skillsMatch * 0.30) +
  (experienceMetrics * 0.25) +
  (formattingQuality * 0.15) +
  (summaryStrength * 0.15) +
  (educationStrength * 0.10) +
  (certificationRelevance * 0.05)

4. GRADE LOGIC:
A+ : 90–100  
A  : 80–89  
B  : 70–79  
C  : 60–69  
D  : 0–59  

5. NEVER include fields not listed above.

Resume text:
${resumeText}
`;

    const aiRes = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "system",
          content: `
YOU MUST RETURN ONLY RAW JSON.
Response MUST start with '{' and end with '}'. 
NEVER add text before or after JSON. 
NEVER use markdown or backticks.
          `,
        },
        { role: "user", content: prompt },
      ],
      temperature: 0,
      top_p: 1,
      presence_penalty: 0,
      frequency_penalty: 0,
    });
    const raw = aiRes.choices[0].message.content || "";

    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let finalJSON;
    try {
      finalJSON = JSON.parse(cleaned);
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: "AI returned invalid JSON",
        raw: cleaned,
      });
    }

    finalJSON.filename = fileName;

    return res.json(finalJSON);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
