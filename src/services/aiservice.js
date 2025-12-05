const groq = require("../config/groq");
const { cleanAI } = require("../utilis/generatePdf");

async function ai(prompt) {
    try {
        const res = await groq.chat.completions.create({
            model: "meta-llama/llama-4-scout-17b-16e-instruct",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 6000
        });

        return cleanAI(res.choices[0].message.content);
    } catch (err) {
        console.log("AI ERROR:", err.message);
        return "Generation failed.";
    }
}

module.exports = { ai };