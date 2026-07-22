import { z } from "zod";

export const createPermitSchema = z.object({
  body: z.object({
    type: z.enum(["HOT_WORK", "CONFINED_SPACE", "WORKING_AT_HEIGHT", "ELECTRICAL"]),
    zoneId: z.string().min(1, "Zone ID is required"),
    checklist: z.array(z.object({
      item: z.string(),
      checked: z.boolean().default(false)
    })).default([]),
    validFrom: z.string().datetime(),
    validTo: z.string().datetime(),
    attachments: z.array(z.string()).default([])
  })
});

export const updatePermitSchema = z.object({
  body: z.object({
    checklist: z.array(z.object({
      item: z.string(),
      checked: z.boolean()
    })).optional(),
    validFrom: z.string().datetime().optional(),
    validTo: z.string().datetime().optional(),
    attachments: z.array(z.string()).optional()
  })
});

export const approvePermitSchema = z.object({
  body: z.object({
    comment: z.string().optional()
  })
});
