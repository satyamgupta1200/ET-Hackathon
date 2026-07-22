import ExcelJS from "exceljs";

export async function exportToExcel(sheetName: string, headers: string[], rows: any[][]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  // Set columns
  worksheet.columns = headers.map((h) => ({ header: h, key: h, width: 20 }));

  // Add rows
  rows.forEach((r) => {
    worksheet.addRow(r);
  });

  // Style header row
  worksheet.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return (buffer as unknown) as Buffer;
}
