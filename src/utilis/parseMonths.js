module.exports = function parseMonths(value) {
  if (!value) return 1;
  const str = String(value).trim().toLowerCase();
  const map = {
    "1": 1, "one": 1, "2": 2, "two": 2, "3": 3, "three": 3,
    "4": 4, "four": 4, "5": 5, "five": 5, "6": 6, "six": 6,
    "7": 7, "seven": 7, "8": 8, "eight": 8, "9": 9, "nine": 9,
    "10": 10, "ten": 10, "11": 11, "eleven": 11, "12": 12, "twelve": 12
  };
  return map[str] || 1;
};