import { AuditLog } from "../../models/AuditLog.js";
import { exportToPDF } from "../exporters/pdfExporter.js";
import { exportToExcel } from "../exporters/excelExporter.js";

export async function generateAuditReport(from: Date, to: Date, format: "pdf" | "xlsx"): Promise<Buffer> {
  const logs = await AuditLog.find({
    timestamp: { $gte: from, $lte: to }
  });

  const title = `Audit Logs History Report (${from.toLocaleDateString()} - ${to.toLocaleDateString()})`;
  const headers = ["Timestamp", "Actor ID", "Action", "Entity", "IP Address"];
  const rows = logs.map((l) => [
    l.timestamp.toISOString(),
    l.actorId,
    l.action,
    `${l.entityType}:${l.entityId}`,
    l.ipAddress || "N/A"
  ]);

  if (format === "pdf") {
    return exportToPDF(title, headers, rows);
  } else {
    return exportToExcel("Audit Logs", headers, rows);
  }
}
