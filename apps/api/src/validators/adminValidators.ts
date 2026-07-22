import { z } from "zod";

export const updateThresholdsSchema = z.object({
  body: z.object({
    warning: z.number().min(0, "Warning threshold must be positive"),
    critical: z.number().min(0, "Critical threshold must be positive")
  }).refine((data) => data.warning < data.critical, {
    message: "Warning threshold must be strictly less than critical threshold",
    path: ["warning"]
  })
});
