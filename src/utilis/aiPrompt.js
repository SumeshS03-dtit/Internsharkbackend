const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.sendToAI = async (resumeText, fileName) => {
 const prompt = `
You are an *ATS Resume Analyzer System*.
Your goal is to maximize the candidate's chances of getting hired by providing critical, harsh, and constructive feedback.

RESUME TEXT:
${resumeText}

### INSTRUCTIONS:
1. *Analyze* the resume text above.
2. *Score* strictly based on the text provided.
3. *Output* ONLY valid JSON matching the structure below.

### CRITICAL RULES:
- *Missing Sections:* If a section (e.g., Projects) is missing, Rating = 0, but "suggestions" MUST contain advice on why to add it and what to include. *NEVER leave suggestions empty.*
- *Strengths/Improvements:* These arrays MUST contain at least 3 items each. Do not return empty arrays.
- *Strict JSON:* No markdown formatting, no code blocks, just raw JSON.

### REQUIRED JSON STRUCTURE:
{
  "success": true,
  "filename": "${fileName}",
  "analysis": {
    "sections": {
      "personalInfo": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "summary": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "experience": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "education": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "skills": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "projects": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      },
      "certifications": { 
        "rating": 0-10, 
        "suggestions": ["Suggestion 1...", "Suggestion 2...", "Suggestion 3..."] 
      }
    },
    "overallScore": 0-100,
    "atsScore": 0-100,
    "grade": "A+ | A | B | C | D",
    "strengths": [
      "Strength 1 (e.g., specific tech stack expertise)",
      "Strength 2 (e.g., years of experience)",
      "Strength 3"
    ],
    "improvements": [
      "Critical Fix 1 (e.g., missing metrics in experience)",
      "Critical Fix 2 (e.g., formatting issues)",
      "Critical Fix 3"
    ]
  }
}
`;



  const aiRes = await groq.chat.completions.create({
    model: "meta-llama/llama-4-scout-17b-16e-instruct",
    messages: [
      { role: "system", content: "Return ONLY JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0,
  });

  let json = aiRes.choices[0].message.content.trim();
  json = json.replace(/```json|```/g, "");

  return JSON.parse(json);
};
