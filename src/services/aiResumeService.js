//AI communication with Groq
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.analyzeResumeAI = async (resumeText, fileName) => {
  const prompt = `... (your long prompt text here, unchanged) ... Resume text: ${resumeText}`;

  const aiRes = await groq.chat.completions.create({
    model: "meta-llama/llama-4-scout-17b-16e-instruct",
    messages: [
      { role: "system", content: "RETURN ONLY VALID JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0,
  });

  const raw = aiRes.choices[0].message.content || "";
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  const result = JSON.parse(cleaned);

  result.filename = fileName;
  return result;
};
