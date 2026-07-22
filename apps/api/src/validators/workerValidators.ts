import { z } from "zod";

export const createWorkerSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Name is required"),
    employeeId: z.string().min(1, "Employee ID is required"),
    trade: z.string().min(1, "Trade is required"),
    zoneId: z.string().optional(),
    certifications: z.array(z.string()).default([]),
    ppeComplianceStatus: z.enum(["COMPLIANT", "NON_COMPLIANT", "UNKNOWN"]).optional()
  })
});

export const updateWorkerSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    trade: z.string().optional(),
    zoneId: z.string().optional(),
    certifications: z.array(z.string()).optional(),
    ppeComplianceStatus: z.enum(["COMPLIANT", "NON_COMPLIANT", "UNKNOWN"]).optional(),
    isActive: z.boolean().optional()
  })
});

export const updateLocationSchema = z.object({
  body: z.object({
    zoneId: z.string().min(1, "Zone ID is required")
  })
});
