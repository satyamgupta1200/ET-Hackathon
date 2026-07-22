import { Response, NextFunction, RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { generateIncidentReport } from "../services/reportGenerators/incidentReport.js";
import { generateSafetyReport } from "../services/reportGenerators/safetyReport.js";
import { generateMonthlyReport } from "../services/reportGenerators/monthlyReport.js";
import { generateAuditReport } from "../services/reportGenerators/auditReport.js";

function setResponseHeaders(res: Response, format: "pdf" | "xlsx", filename: string) {
  if (format === "pdf") {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}.pdf"`);
  } else {
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}.xlsx"`);
  }
}

export const exportIncident: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const format = (req.query.format as "pdf" | "xlsx") || "pdf";

  try {
    const buffer = await generateIncidentReport(id, format);
    setResponseHeaders(res, format, `incident_report_${id}`);
    res.send(buffer);
  } catch (err: any) {
    next(new AppError(err.message, 400));
  }
});

export const exportSafety: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const from = req.query.from ? new Date(req.query.from as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = req.query.to ? new Date(req.query.to as string) : new Date();
  const format = (req.query.format as "pdf" | "xlsx") || "pdf";

  try {
    const buffer = await generateSafetyReport(from, to, format);
    setResponseHeaders(res, format, "safety_report");
    res.send(buffer);
  } catch (err: any) {
    next(new AppError(err.message, 400));
  }
});

export const exportMonthly: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const dateStr = (req.query.month as string) || new Date().toISOString().substring(0, 7); // e.g. "2026-07"
  const [year, month] = dateStr.split("-").map(Number);
  const format = (req.query.format as "pdf" | "xlsx") || "pdf";

  try {
    const buffer = await generateMonthlyReport(year, month, format);
    setResponseHeaders(res, format, `monthly_safety_report_${dateStr}`);
    res.send(buffer);
  } catch (err: any) {
    next(new AppError(err.message, 400));
  }
});

export const exportAudit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const from = req.query.from ? new Date(req.query.from as string) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const to = req.query.to ? new Date(req.query.to as string) : new Date();
  const format = (req.query.format as "pdf" | "xlsx") || "pdf";

  try {
    const buffer = await generateAuditReport(from, to, format);
    setResponseHeaders(res, format, "audit_log_report");
    res.send(buffer);
  } catch (err: any) {
    next(new AppError(err.message, 400));
  }
});
