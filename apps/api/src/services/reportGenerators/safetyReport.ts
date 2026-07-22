import ExcelJS from "exceljs";
import { Alert } from "../../models/Alert.js";
import { Incident } from "../../models/Incident.js";
import { Sensor } from "../../models/Sensor.js";

export async function generateSafetyReport(from: Date, to: Date, format: "pdf" | "xlsx"): Promise<Buffer> {
  // 1. Fetch data in scope
  const alerts = await Alert.find({ createdAt: { $gte: from, $lte: to } }).populate("zoneId");
  const incidents = await Incident.find({ createdAt: { $gte: from, $lte: to } }).populate("zoneId");
  const sensors = await Sensor.find({ isArchived: false }).populate("zoneId");

  if (format === "xlsx") {
    const workbook = new ExcelJS.Workbook();

    // Sheet 1: Alert Summary
    const sheet1 = workbook.addWorksheet("Alert Summary");
    sheet1.columns = [
      { header: "Date", key: "date", width: 22 },
      { header: "Severity", key: "severity", width: 15 },
      { header: "Zone Name", key: "zone", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Recommended Action", key: "action", width: 35 }
    ];
    alerts.forEach(a => {
      sheet1.addRow({
        date: a.createdAt.toISOString(),
        severity: a.severity,
        zone: (a.zoneId as any)?.name || "N/A",
        status: a.status,
        action: a.recommendedAction || "None"
      });
    });
    sheet1.getRow(1).font = { bold: true };

    // Sheet 2: Incident Summary
    const sheet2 = workbook.addWorksheet("Incident Summary");
    sheet2.columns = [
      { header: "Date", key: "date", width: 22 },
      { header: "Type", key: "type", width: 20 },
      { header: "Severity", key: "severity", width: 15 },
      { header: "Status", key: "status", width: 15 },
      { header: "Description", key: "desc", width: 40 }
    ];
    incidents.forEach(i => {
      sheet2.addRow({
        date: i.createdAt.toISOString(),
        type: i.type,
        severity: i.severity,
        status: i.status,
        desc: i.description
      });
    });
    sheet2.getRow(1).font = { bold: true };

    // Sheet 3: Sensor Anomalies
    const sheet3 = workbook.addWorksheet("Sensor Anomalies");
    sheet3.columns = [
      { header: "Sensor ID", key: "sensor", width: 15 },
      { header: "Zone Name", key: "zone", width: 20 },
      { header: "Peak Value", key: "value", width: 15 },
      { header: "Timestamp", key: "date", width: 22 }
    ];
    sensors.forEach(s => {
      sheet3.addRow({
        sensor: s.sensorId,
        zone: (s.zoneId as any)?.name || "N/A",
        value: s.lastReading?.value !== undefined ? s.lastReading.value : 0,
        date: s.lastReading?.timestamp ? s.lastReading.timestamp.toISOString() : "N/A"
      });
    });
    sheet3.getRow(1).font = { bold: true };

    const buffer = await workbook.xlsx.writeBuffer();
    return (buffer as unknown) as Buffer;
  } else {
    // PDF fallback (basic table rows helper matching safetyReport.ts template)
    const { exportToPDF } = await import("../exporters/pdfExporter.js");
    const title = `Safety Alerts Report Summary (${from.toLocaleDateString()} - ${to.toLocaleDateString()})`;
    
    const lines = alerts.map((a) => [
      `Alert [ID: ${a._id}] - Severity: ${a.severity} | Zone: ${(a.zoneId as any)?.name || 'N/A'} | Status: ${a.status} | Time: ${a.createdAt.toISOString()}`
    ]);

    const sections = [
      { heading: "Summary Alerts Feed Logs", lines }
    ];

    return exportToPDF(title, sections);
  }
}
