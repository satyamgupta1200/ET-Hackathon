import { Response, NextFunction, RequestHandler } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { Zone } from "../models/Zone.js";
import { Sensor } from "../models/Sensor.js";
import { riskEngineClient, SensorInput } from "../services/riskEngineClient.js";

// Module-level cache configuration
interface RiskCache {
  timestamp: number;
  data: {
    plantRiskScore: number;
    zones: Array<{
      zoneId: string;
      name: string;
      score: number;
      level: string;
      narrative: string;
    }>;
  };
}

let cachedRisk: RiskCache | null = null;
const CACHE_TTL_MS = 120000; // 2 minutes — reduces Gemini API call volume

export const getCurrentRisk: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const now = Date.now();
  if (cachedRisk && (now - cachedRisk.timestamp < CACHE_TTL_MS)) {
    return res.status(200).json({ success: true, data: cachedRisk.data });
  }

  // 1. Fetch all zones
  const zones = await Zone.find({ isArchived: false });
  
  // 2. Fetch sensor data and call riskEngineClient in parallel for each zone
  const zoneRiskPromises = zones.map(async (zone) => {
    const sensors = await Sensor.find({ zoneId: zone._id, isArchived: false });
    
    // Map sensors to the required internal format
    const sensorSnapshots: SensorInput[] = sensors.map(s => ({
      type: s.type,
      value: s.lastReading?.value !== undefined ? s.lastReading.value : 0,
      threshold_warning: s.thresholds.warning,
      threshold_critical: s.thresholds.critical
    }));

    // Call internal risk engine
    const aiResult = await riskEngineClient.scoreZone(zone._id.toString(), sensorSnapshots);

    if (aiResult) {
      return {
        zoneId: zone._id.toString(),
        name: zone.name,
        score: aiResult.score,
        level: aiResult.level,
        narrative: aiResult.narrative
      };
    }

    // AI Engine down or timed out. Calculate fallback score:
    // percentage of warning threshold crossings
    const crossedWarningCount = sensorSnapshots.filter(s => s.value >= s.threshold_warning).length;
    const totalSensors = sensorSnapshots.length;
    const score = totalSensors > 0 ? (crossedWarningCount / totalSensors) * 100 : 0;
    
    let level = "SAFE";
    if (score > 80) level = "CRITICAL";
    else if (score > 60) level = "HIGH";
    else if (score > 40) level = "MODERATE";
    else if (score > 20) level = "LOW";

    return {
      zoneId: zone._id.toString(),
      name: zone.name,
      score: parseFloat(score.toFixed(1)),
      level,
      narrative: `Zone ${zone.name}: ${level} risk calculated using fallback rule metrics.`
    };
  });

  const resolvedZones = await Promise.all(zoneRiskPromises);

  // Overall plant risk score is the average of individual zone scores
  const totalScoreSum = resolvedZones.reduce((sum, z) => sum + z.score, 0);
  const plantRiskScore = resolvedZones.length > 0 ? parseFloat((totalScoreSum / resolvedZones.length).toFixed(1)) : 0;

  const responseData = {
    plantRiskScore,
    zones: resolvedZones
  };

  // Cache results
  cachedRisk = {
    timestamp: now,
    data: responseData
  };

  res.status(200).json({ success: true, data: responseData });
});

export const getZoneRisk: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const zoneId = req.params.zoneId;
  const zone = await Zone.findById(zoneId);
  if (!zone) {
    return res.status(404).json({ success: false, error: { message: "Zone not found" } });
  }

  const sensors = await Sensor.find({ zoneId: zone._id, isArchived: false });
  const sensorSnapshots: SensorInput[] = sensors.map(s => ({
    type: s.type,
    value: s.lastReading?.value !== undefined ? s.lastReading.value : 0,
    threshold_warning: s.thresholds.warning,
    threshold_critical: s.thresholds.critical
  }));

  const aiResult = await riskEngineClient.scoreZone(zoneId, sensorSnapshots);
  if (aiResult) {
    return res.status(200).json({
      success: true,
      data: {
        zoneId,
        riskScore: aiResult.score,
        level: aiResult.level,
        narrative: aiResult.narrative
      }
    });
  }

  // Fallback
  const crossedWarningCount = sensorSnapshots.filter(s => s.value >= s.threshold_warning).length;
  const totalSensors = sensorSnapshots.length;
  const score = totalSensors > 0 ? (crossedWarningCount / totalSensors) * 100 : 0;
  let level = "SAFE";
  if (score > 80) level = "CRITICAL";
  else if (score > 60) level = "HIGH";
  else if (score > 40) level = "MODERATE";
  else if (score > 20) level = "LOW";

  res.status(200).json({
    success: true,
    data: {
      zoneId,
      riskScore: parseFloat(score.toFixed(1)),
      level,
      narrative: `Zone ${zone.name}: ${level} risk calculated using fallback rule metrics.`
    }
  });
});

export const getZoneTrend: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // Return standard empty trend
  res.status(200).json({
    success: true,
    data: {
      zoneId: req.params.zoneId,
      trend: []
    }
  });
});
