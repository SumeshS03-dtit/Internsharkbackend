//text extraction
const PDFParser = require("pdf2json");

exports.extractPdfText = (filePath) => {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser();

    parser.on("pdfParser_dataError", (err) => reject(err.parserError));
    parser.on("pdfParser_dataReady", (data) => {
      let text = "";
      data.Pages.forEach((page) => {
        page.Texts.forEach((t) => text += decodeURIComponent(t.R[0].T) + " ");
        text += "\n";
      });
      resolve(text.trim());
    });

    parser.loadPDF(filePath);
  });
};