import PDFDocument from "pdfkit";

export async function exportToPDF(
  title: string, 
  sectionsOrHeaders: Array<{ heading: string; lines: string[][] }> | string[],
  maybeRows?: any[][]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (err) => reject(err));

    // Cover Title Header
    doc.fontSize(22).fillColor("#1e1b4b").text("SafeVision AI", { align: "center" });
    doc.fontSize(16).fillColor("#475569").text(title, { align: "center" });
    doc.moveDown(2);

    // Support legacy (title, headers, rows) signature alongside the structured section array
    if (maybeRows && Array.isArray(sectionsOrHeaders)) {
      const headers = sectionsOrHeaders as string[];
      const rows = maybeRows;

      doc.fontSize(10);
      const startX = 50;
      let startY = 150;
      const colWidth = 500 / headers.length;

      // Header row
      headers.forEach((h, i) => {
        doc.text(h, startX + i * colWidth, startY, { bold: true } as any);
      });

      doc.moveTo(startX, startY + 15).lineTo(startX + 500, startY + 15).stroke();
      startY += 25;

      // Data rows
      rows.forEach((row) => {
        row.forEach((val, i) => {
          doc.text(String(val), startX + i * colWidth, startY);
        });
        startY += 20;

        if (startY > 700) {
          doc.addPage();
          startY = 50;
        }
      });
    } else {
      const sections = sectionsOrHeaders as Array<{ heading: string; lines: string[][] }>;
      sections.forEach((sect) => {
        doc.fontSize(12).fillColor("#312e81").text(sect.heading, { underline: true });
        doc.moveDown(0.5);

        sect.lines.forEach((line) => {
          if (line.length === 2) {
            doc.fontSize(10).fillColor("#0f172a").text(`${line[0]}: `, { stroke: false, continued: true })
               .fillColor("#334155").text(String(line[1]));
          } else if (line.length === 1) {
            doc.fontSize(10).fillColor("#334155").text(String(line[0]));
          }
          doc.moveDown(0.2);
        });

        doc.moveDown(1.5);
      });
    }

    doc.end();
  });
}
