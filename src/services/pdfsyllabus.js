const fs = require("fs-extra");
const PDFDocument = require("pdfkit");

function drawHeaderFooter(doc) {
    const w = doc.page.width;
    const h = doc.page.height;
    const m = 36;

    doc.save();
    doc.rect(m, m, w - m * 2, h - m * 2).stroke();

    doc.font("Times-Roman").fontSize(9);
    doc._font.id = "F1";

    const topX = w - m - 8;
    const topY = h - m - 20;
    doc.addContent(`q
0 1 -1 0 ${topX} ${topY} cm
BT /F1 9 Tf () Tj ET
Q`);

    const botX = w - m - 8;
    const botY = m + 20;
    doc.addContent(`q
0 1 -1 0 ${botX} ${botY} cm
BT /F1 9 Tf () Tj ET
Q`);

    doc.restore();
}

function createPDF(filePath, subject, durationLabel, content) {
    return new Promise((resolve) => {
        const doc = new PDFDocument({
            size: "A4",
            margins: { top: 90, bottom: 70, left: 50, right: 70 }
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        drawHeaderFooter(doc);

        doc.on("pageAdded", () => {
            drawHeaderFooter(doc);
            doc.moveDown(1);
        });

        doc.font("Times-Bold").fontSize(20).text(subject, { align: "center" });
        doc.moveDown(0.4);

        doc.font("Times-Roman").fontSize(12).text(durationLabel, { align: "center" });
        doc.moveDown(1);

        const lines = content.split("\n");
        const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;

        lines.forEach((line) => {
            const text = line.trim();
            if (!text) return;

            // WEEK
            if (/^Week/i.test(text)) {
                doc.font("Times-Bold").fontSize(16).text(text);
                return;
            }

            // TOPIC
            if (/^Topic/i.test(text)) {
                doc.font("Times-Bold").fontSize(14).text(text);
                return;
            }

            // SECTION HEADINGS
            if (/^(Explanation|Code Example|MCQs|Homework)/i.test(text)) {
                doc.font("Times-Bold").fontSize(12).text(text);
                return;
            }

            // OPTIONS
            if (/^[A-D]\)/.test(text)) {
                doc.font("Times-Roman").fontSize(11).text(text, { indent: 15 });
                return;
            }

            // NORMAL TEXT
            doc.font("Times-Roman").fontSize(11).text(text, { width, lineGap: 3 });
        });

        doc.end();
        stream.on("finish", resolve);
    });
}

module.exports = { createPDF };
