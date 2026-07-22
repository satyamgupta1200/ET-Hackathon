import { Incident } from "../../models/Incident.js";
import { Alert } from "../../models/Alert.js";
import { exportToPDF } from "../exporters/pdfExporter.js";
import { exportToExcel } from "../exporters/excelExporter.js";

export async function generateIncidentReport(incidentId: string, format: "pdf" | "xlsx"): Promise<Buffer> {
  const incident = await Incident.findById(incidentId)
    .populate("zoneId reportedBy linkedAlerts timeline.actor");
    
  if (!incident) {
    throw new Error("Incident not found");
  }

  if (format === "pdf") {
    // Generate styled PDF structure using formatted sections
    const title = `Incident Report - ID: ${incident._id}`;
    
    // Overview metadata section
    const overviewLines = [
      ["Type", incident.type],
      ["Zone Location", (incident.zoneId as any)?.name || "N/A"],
      ["Severity Level", incident.severity],
      ["Operational Status", incident.status],
      ["Reported By", (incident.reportedBy as any)?.name || "N/A"],
      ["Description Details", incident.description],
      ["Date Logged", incident.createdAt.toISOString()]
    ];

    // Timeline section
    const timelineLines = (incident.timeline || []).map((t) => [
      `[${t.timestamp.toISOString()}] (Actor: ${(t.actor as any)?.name || 'System'}) - ${t.event} ${t.note ? `(Note: ${t.note})` : ''}`
    ]);

    // Linked alerts section
    const alertLines = (incident.linkedAlerts || []).map((a: any) => [
      `Alert [ID: ${a._id}] - Type: ${a.type} | Severity: ${a.severity} | Recommendation: ${a.recommendedAction || 'None'}`
    ]);

    // AI summarization section
    const aiLines = [
      ["Executive Narrative Summary", incident.aiSummary || "N/A"],
      ["Root Cause Analysis (RCA)", incident.rootCauseAnalysis || "N/A"]
    ];

    const sections = [
      { heading: "1. Overview Metadata Details", lines: overviewLines },
      { heading: "2. Historical Timeline Sequence", lines: timelineLines.length > 0 ? timelineLines : [["No timeline events logged."]] },
      { heading: "3. Interconnected Sensor Alerts", lines: alertLines.length > 0 ? alertLines : [["No alerts mapped to this incident file."]] },
      { heading: "4. Automated Safety AI Insights", lines: aiLines }
    ];

    return exportToPDF(title, sections);
  } else {
    // Standard rows format for Excel
    const headers = ["Attribute Key", "Value Details"];
    const rows = [
      ["ID", incident._id.toString()],
      ["Type", incident.type],
      ["Zone", (incident.zoneId as any)?.name || "N/A"],
      ["Severity", incident.severity],
      ["Status", incident.status],
      ["Reported By", (incident.reportedBy as any)?.name || "N/A"],
      ["Description", incident.description],
      ["AI Summary", incident.aiSummary || "N/A"],
      ["Root Cause Analysis", incident.rootCauseAnalysis || "N/A"],
      ["Date Created", incident.createdAt.toISOString()]
    ];

    return exportToExcel("Incident Report Overview", headers, rows);
  }
}
