import { z } from "zod";
import { SensorType } from "shared-types";

export const registerSensorSchema = z.object({
  body: z.object({
    sensorId: z.string().min(1, "Sensor ID is required"),
    type: z.nativeEnum(SensorType),
    zoneId: z.string().min(1, "Zone ID is required"),
    unit: z.string().min(1, "Unit is required"),
    thresholds: z.object({
      warning: z.number(),
      critical: z.number()
    })
  })
});

export const updateSensorSchema = z.object({
  body: z.object({
    zoneId: z.string().optional(),
    unit: z.string().optional(),
    thresholds: z.object({
      warning: z.number(),
      critical: z.number()
    }).optional()
  })
});

export const ingestReadingSchema = z.object({
  body: z.object({
    value: z.number(),
    timestamp: z.string().datetime().optional()
  })
});
