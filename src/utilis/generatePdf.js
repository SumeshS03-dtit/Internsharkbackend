function cleanAI(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/[*_#]/g, "")
    .replace(/Intersharks/g, "")
    .replace(/DoubleTap Innovations and Technology\.ai/g, "")
    .trim();
}

function getTopicsPerWeek(level) {
  const l = level.toLowerCase();
  if (l === "fresher") return 15;
  if (["entry", "junior", "mid", "mid-level", "entry-level"].includes(l))
    return 25;
  if (["experienced", "experience", "senior"].includes(l))
    return 35;
  return 15;
}

function difficultyText(level) {
  const l = level.toLowerCase();
  if (l === "fresher") return { name: "Easy", desc: "Simple beginner-friendly explanations." };
  if (["entry", "junior", "mid", "mid-level"].includes(l))
    return { name: "Medium", desc: "Moderately detailed practical explanations." };
  return { name: "Hard", desc: "Deep advanced explanations for experienced developers." };
}

function parseMonths(value) {
  if (typeof value === "number") return value;

  if (typeof value === "string") {
    const v = value.trim().toLowerCase();

    const map = {
      "1": 1, "one": 1,
      "2": 2, "two": 2,
      "3": 3, "three": 3,
      "4": 4, "four": 4,
      "5": 5, "five": 5,
      "6": 6, "six": 6,
      "7": 7, "seven": 7,
      "8": 8, "eight": 8,
      "9": 9, "nine": 9,
      "10": 10, "ten": 10,
      "11": 11, "eleven": 11,
      "12": 12, "twelve": 12
    };

    if (map[v] != null) return map[v];
  }

  return NaN;
}

module.exports = { cleanAI, getTopicsPerWeek, difficultyText, parseMonths };
