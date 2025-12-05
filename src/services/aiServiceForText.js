const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.ai = async (prompt) => {
  try {
    const res = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 8000,
      temperature: 0.2
    });
    return res.choices[0].message.content;
  } catch (err) {
    console.log("AI ERROR:", err.message);
    return "";
  }
};
