import { z } from "zod";
import { AlertSeverity, IncidentStatus } from "shared-types";

export const createIncidentSchema = z.object({
  body: z.object({
    type: z.string().min(1, "Type is required"),
    zoneId: z.string().min(1, "Zone ID is required"),
    severity: z.nativeEnum(AlertSeverity),
    description: z.string().min(1, "Description is required"),
    reportedBy: z.string().optional(),
    witnessWorkers: z.array(z.string()).default([]),
    evidenceFiles: z.array(z.string()).default([])
  })
});

export const updateIncidentSchema = z.object({
  body: z.object({
    description: z.string().optional(),
    severity: z.nativeEnum(AlertSeverity).optional(),
    assignedOfficer: z.string().optional(),
    evidenceFiles: z.array(z.string()).optional()
  })
});

export const updateIncidentStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(IncidentStatus),
    note: z.string().optional()
  })
});

export const addCommentSchema = z.object({
  body: z.object({
    comment: z.string().min(1, "Comment is required")
  })
});
