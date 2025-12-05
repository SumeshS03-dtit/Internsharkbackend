module.exports = function extractJSON(text) {
  try {
    let cleaned = text
      .trim()
      .replace(/json/g, "")
      .replace(/\r/g, "");

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) return null;
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
};

