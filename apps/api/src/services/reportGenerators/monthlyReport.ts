import { Incident } from "../../models/Incident.js";
import { exportToPDF } from "../exporters/pdfExporter.js";
import { exportToExcel } from "../exporters/excelExporter.js";

export async function generateMonthlyReport(year: number, month: number, format: "pdf" | "xlsx"): Promise<Buffer> {
  const from = new Date(year, month - 1, 1);
  const to = new Date(year, month, 0, 23, 59, 59);

  const incidents = await Incident.find({
    createdAt: { $gte: from, $lte: to }
  }).populate("zoneId");

  const title = `Monthly Safety Incident Summary (${month}/${year})`;
  const headers = ["ID", "Type", "Zone", "Severity", "Status", "Date"];
  const rows = incidents.map((i) => [
    i._id.toString(),
    i.type,
    (i.zoneId as any)?.name || "N/A",
    i.severity,
    i.status,
    i.createdAt.toISOString()
  ]);

  if (format === "pdf") {
    return exportToPDF(title, headers, rows);
  } else {
    return exportToExcel("Monthly Incidents", headers, rows);
  }
}
