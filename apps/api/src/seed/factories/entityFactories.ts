import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserRole, SensorType, PermitStatus, AlertSeverity, IncidentStatus } from "shared-types";
import { PPEComplianceStatus } from "../../models/Worker.js";
import { PermitType } from "../../models/Permit.js";
import { AlertType, AlertStatus } from "../../models/Alert.js";
import { MachineStatus } from "../../models/Machine.js";
import {
  randomItem,
  randomItems,
  randomNumber,
  randomBoolean,
  randomString
} from "./randomDataGenerator.js";

// Pre-hash password for fast seeding
const HASHED_PASSWORD = bcrypt.hashSync("SafeVision@123", 12);

export const createUser = (role: UserRole, email: string, name: string) => {
  return {
    email,
    passwordHash: HASHED_PASSWORD,
    name,
    role,
    isActive: true,
    notificationPreferences: {
      low: { email: true, sms: false, dashboard: true },
      medium: { email: true, sms: false, dashboard: true },
      high: { email: true, sms: true, dashboard: true },
      critical: { email: true, sms: true, dashboard: true }
    }
  };
};

export const createZone = (name: string) => {
  return {
    name,
    coordinates: [
      [randomNumber(0, 50), randomNumber(0, 50)],
      [randomNumber(50, 100), randomNumber(0, 50)],
      [randomNumber(50, 100), randomNumber(50, 100)],
      [randomNumber(0, 50), randomNumber(50, 100)]
    ],
    riskWeight: parseFloat((Math.random() * 2 + 1).toFixed(1)),
    requiresMask: randomBoolean(0.4),
    isRestricted: randomBoolean(0.2)
  };
};

export const createWorker = (name: string, employeeId: string, zoneId: mongoose.Types.ObjectId) => {
  const trades = ["Electrician", "Welder", "Fitter", "Mechanic", "Auditor", "Scaffolder"];
  const certs = ["OSHA 30", "First Aid", "Confined Space Entry", "Hot Work Permit B"];
  return {
    name,
    employeeId,
    trade: randomItem(trades),
    zoneId,
    certifications: randomItems(certs, 2),
    ppeComplianceStatus: randomItem(Object.values(PPEComplianceStatus)),
    currentLocation: {
      zoneId,
      updatedAt: new Date()
    },
    photoUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${employeeId}`,
    isActive: true
  };
};

export const createSensor = (sensorId: string, type: SensorType, zoneId: mongoose.Types.ObjectId) => {
  const units: Record<SensorType, string> = {
    [SensorType.GAS]: "ppm",
    [SensorType.TEMPERATURE]: "°C",
    [SensorType.HUMIDITY]: "%",
    [SensorType.PRESSURE]: "kPa",
    [SensorType.SMOKE]: "mg/m³",
    [SensorType.VIBRATION]: "mm/s"
  };

  const warningThreshold = randomNumber(40, 70);
  const criticalThreshold = warningThreshold + randomNumber(15, 30);

  return {
    sensorId,
    type,
    zoneId,
    unit: units[type],
    thresholds: {
      warning: warningThreshold,
      critical: criticalThreshold
    },
    lastReading: {
      value: randomNumber(20, 50),
      timestamp: new Date()
    }
  };
};

export const createMachine = (name: string, zoneId: mongoose.Types.ObjectId, linkedSensors: string[]) => {
  const types = ["Turbine", "Compressor", "Centrifuge", "Generator", "HVAC"];
  const lastMaintenance = new Date();
  lastMaintenance.setDate(lastMaintenance.getDate() - randomNumber(10, 200));

  return {
    name,
    zoneId,
    type: randomItem(types),
    lastMaintenanceDate: lastMaintenance,
    maintenanceIntervalDays: randomItem([30, 90, 180, 360]),
    status: randomItem(Object.values(MachineStatus)),
    linkedSensors
  };
};

export const createPermit = (
  type: PermitType,
  requesterId: mongoose.Types.ObjectId,
  zoneId: mongoose.Types.ObjectId
) => {
  const validFrom = new Date();
  validFrom.setDate(validFrom.getDate() - randomNumber(1, 5));
  const validTo = new Date(validFrom);
  validTo.setHours(validTo.getHours() + randomNumber(8, 72));

  return {
    type,
    requesterId,
    zoneId,
    checklist: [
      { item: "PPE compliance verified", checked: true },
      { item: "Fire extinguisher on-site", checked: randomBoolean() },
      { item: "Gas monitor calibrated", checked: true },
      { item: "Lockout-Tagout complete", checked: randomBoolean(0.7) }
    ],
    status: randomItem(Object.values(PermitStatus)),
    approvalChain: [],
    validFrom,
    validTo,
    attachments: [`doc_${randomString(4)}.pdf`]
  };
};

export const createAlert = (
  type: AlertType,
  severity: AlertSeverity,
  zoneId: mongoose.Types.ObjectId,
  sourceRef: string
) => {
  return {
    type,
    severity,
    zoneId,
    sourceRef,
    status: randomItem(Object.values(AlertStatus)),
    recommendedAction: "Evacuate high risk area and verify ventilation systems.",
    isPredictive: type === AlertType.PREDICTIVE,
    projectedTimeToCritical: type === AlertType.PREDICTIVE ? randomNumber(5, 60) : undefined
  };
};

export const createIncident = (
  type: string,
  zoneId: mongoose.Types.ObjectId,
  reportedBy: mongoose.Types.ObjectId,
  witnessWorkerId: mongoose.Types.ObjectId,
  alertId: mongoose.Types.ObjectId
) => {
  return {
    type,
    zoneId,
    severity: randomItem(Object.values(AlertSeverity)),
    description: "Abnormal gas threshold triggered followed by partial system pressure loss.",
    status: randomItem(Object.values(IncidentStatus)),
    reportedBy,
    assignedOfficer: reportedBy,
    linkedAlerts: [alertId],
    evidenceFiles: [`evidence_${randomString(4)}.jpg`],
    witnessWorkers: [witnessWorkerId],
    timeline: [
      {
        event: "Telemetry sensor alert logged",
        actor: reportedBy,
        timestamp: new Date(),
        note: "Warning threshold exceeded on gas sensor."
      }
    ],
    aiSummary: "Incident began with gas leak warnings and was quickly responded to by zone safety officer.",
    rootCauseAnalysis: "Faulty seals on valve V-12."
  };
};
