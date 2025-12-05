const PDFParser = require("pdf2json");

module.exports = function extractTextFromPdf(filePath) {
  return new Promise((resolve) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", () => resolve(""));
    pdfParser.on("pdfParser_dataReady", (data) => {
      let text = "";
      try {
        data.Pages.forEach((page) => {
          page.Texts.forEach((t) => {
            let raw = t.R[0].T;
            try {
              raw = decodeURIComponent(raw);
            } catch {}
            text += raw + " ";
          });
          text += "\n";
        });
        resolve(text.trim());
      } catch {
        resolve("");
      }
    });

    pdfParser.loadPDF(filePath);
  });
};
