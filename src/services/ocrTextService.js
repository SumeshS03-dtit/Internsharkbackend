const fs = require("fs");
const path = require("path");
const poppler = require("pdf-poppler");
const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

module.exports = async function extractTextUsingOCR(filePath) {
  try {
    const outputDir = path.dirname(filePath);
    const baseName = path.basename(filePath, path.extname(filePath));

    await poppler.convert(filePath, {
      format: "png", out_dir: outputDir, out_prefix: baseName, page: 1
    });

    const imagePath = path.join(outputDir, `${baseName}-1.png`);
    if (!fs.existsSync(imagePath)) return "";

    const base64Image = fs.readFileSync(imagePath).toString("base64");

    const aiRes = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Extract all text from this resume image clearly." },
            { type: "image_url", image_url: { url: `data:image/png;base64,${base64Image}` } }
          ]
        }
      ]
    });

    fs.unlink(imagePath, () => {});
    return aiRes.choices[0].message.content.trim();
  } catch {
    return "";
  }
};
