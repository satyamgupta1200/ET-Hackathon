import { z } from "zod";

export const createZoneSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Name is required"),
    coordinates: z.array(z.array(z.number())).default([]),
    riskWeight: z.number().min(0).optional(),
    requiresMask: z.boolean().optional(),
    isRestricted: z.boolean().optional()
  })
});

export const updateZoneSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    coordinates: z.array(z.array(z.number())).optional(),
    riskWeight: z.number().min(0).optional(),
    requiresMask: z.boolean().optional(),
    isRestricted: z.boolean().optional()
  })
});
