//text extraction
const PDFParser = require("pdf2json");

exports.extractPdfText = (filePath) => {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (err) => reject(err.parserError));
    pdfParser.on("pdfParser_dataReady", (pdfData) => {
      let text = "";

      pdfData.Pages.forEach((page) => {
        page.Texts.forEach((t) => {
          let raw = t.R[0].T;
          let decoded = raw;

          // Safely decode; if invalid URI, fall back to raw text
          try {
            decoded = decodeURIComponent(raw);
          } catch (_) {
            decoded = raw; // just use as-is if malformed
          }

          text += decoded + " ";
        });
        text += "\n";
      });

      resolve(text.trim());
    });

    pdfParser.loadPDF(filePath);
  });
};
