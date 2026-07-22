import mongoose from "mongoose";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db.js";
import {
  User,
  Zone,
  Worker,
  Sensor,
  Machine,
  Permit,
  Alert,
  Incident,
  SensorReading,
  MaintenanceLog,
  Violation,
  NotificationLog,
  AuditLog,
  FileAsset,
  ChatSession,
  ScadaSnapshot
} from "../models/index.js";
import { UserRole, SensorType, AlertSeverity } from "shared-types";
import { PermitType } from "../models/Permit.js";
import { AlertType } from "../models/Alert.js";
import {
  createUser,
  createZone,
  createWorker,
  createSensor,
  createMachine,
  createPermit,
  createAlert,
  createIncident
} from "./factories/entityFactories.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeed() {
  const isReset = process.argv.includes("--reset");

  if (isReset && process.env.NODE_ENV === "production") {
    console.error("❌ ERROR: Cannot run reset command in production environment!");
    process.exit(1);
  }

  // Connect to DB using shared connector
  await connectDB();

  if (isReset) {
    console.log("🧹 Reset option passed. Clearing existing database collection data...");
    await Promise.all([
      User.deleteMany({}),
      Zone.deleteMany({}),
      Worker.deleteMany({}),
      Sensor.deleteMany({}),
      Machine.deleteMany({}),
      Permit.deleteMany({}),
      Alert.deleteMany({}),
      Incident.deleteMany({}),
      SensorReading.deleteMany({}),
      MaintenanceLog.deleteMany({}),
      Violation.deleteMany({}),
      NotificationLog.deleteMany({}),
      AuditLog.deleteMany({}),
      FileAsset.deleteMany({}),
      ChatSession.deleteMany({}),
      ScadaSnapshot.deleteMany({})
    ]);
    console.log("✅ Clear finished.");
  }

  console.log("🌱 Seeding SafeVision database...");

  // 1. Create 5 Zones
  const zoneNames = ["BoilerRoom", "ChemicalPlant", "ElectricalRoom", "Warehouse", "MainFloor"];
  const zonesToInsert = zoneNames.map(createZone);
  const zones = await Zone.insertMany(zonesToInsert);
  console.log(`✅ Seeded ${zones.length} Zones.`);

  // 2. Create 4 Users
  const seededUsers = [
    createUser(UserRole.ADMIN, "admin@safevision.ai", "System Admin"),
    createUser(UserRole.WORKER, "worker@safevision.ai", "John Worker"),
    createUser(UserRole.SAFETY_OFFICER, "officer@safevision.ai", "Sarah Officer"),
    createUser(UserRole.AUDITOR, "auditor@safevision.ai", "Bob Auditor")
  ];
  const users = await User.insertMany(seededUsers);
  console.log(`✅ Seeded ${users.length} Users.`);

  const requesterId = users[1]._id as mongoose.Types.ObjectId;
  const officerId = users[2]._id as mongoose.Types.ObjectId;

  // 3. Create 20 Workers across zones
  const workersToInsert = [];
  for (let i = 1; i <= 20; i++) {
    const name = `Worker ${i}`;
    const employeeId = `EMP-${1000 + i}`;
    const zone = zones[i % zones.length]._id as mongoose.Types.ObjectId;
    workersToInsert.push(createWorker(name, employeeId, zone));
  }
  const workers = await Worker.insertMany(workersToInsert);
  console.log(`✅ Seeded ${workers.length} Workers.`);

  // 4. Create 30 Sensors (6 per zone, 1 of each type)
  const sensorsToInsert = [];
  const sensorTypes = Object.values(SensorType);
  let sensorCount = 0;
  for (const zone of zones) {
    for (const type of sensorTypes) {
      sensorCount++;
      const sensorId = `SEN-${sensorCount.toString().padStart(3, "0")}`;
      sensorsToInsert.push(createSensor(sensorId, type, zone._id as mongoose.Types.ObjectId));
    }
  }
  const sensors = await Sensor.insertMany(sensorsToInsert);
  console.log(`✅ Seeded ${sensors.length} Sensors.`);

  // 5. Create 5 Machines
  const machinesToInsert = [];
  for (let i = 0; i < 5; i++) {
    const zone = zones[i % zones.length];
    const name = `${zone.name} Machine ${i + 1}`;
    // Link some random sensor IDs in the zone
    const linkedSensors = sensors
      .filter((s) => s.zoneId.toString() === zone._id.toString())
      .slice(0, 2)
      .map((s) => s.sensorId);
    machinesToInsert.push(createMachine(name, zone._id as mongoose.Types.ObjectId, linkedSensors));
  }
  const machines = await Machine.insertMany(machinesToInsert);
  console.log(`✅ Seeded ${machines.length} Machines.`);

  // 6. Create 10 Permits
  const permitsToInsert = [];
  const permitTypes = Object.values(PermitType);
  for (let i = 0; i < 10; i++) {
    const type = permitTypes[i % permitTypes.length];
    const zone = zones[i % zones.length]._id as mongoose.Types.ObjectId;
    permitsToInsert.push(createPermit(type, requesterId, zone));
  }
  const permits = await Permit.insertMany(permitsToInsert);
  console.log(`✅ Seeded ${permits.length} Permits.`);

  // 7. Create 15 Alerts
  const alertsToInsert = [];
  const alertTypes = Object.values(AlertType);
  const alertSeverities = Object.values(AlertSeverity);
  for (let i = 0; i < 15; i++) {
    const zone = zones[i % zones.length];
    const type = alertTypes[i % alertTypes.length];
    const severity = alertSeverities[i % alertSeverities.length];
    const sourceRef = `SEN-00${(i % 9) + 1}`;
    alertsToInsert.push(createAlert(type, severity, zone._id as mongoose.Types.ObjectId, sourceRef));
  }
  const alerts = await Alert.insertMany(alertsToInsert);
  console.log(`✅ Seeded ${alerts.length} Alerts.`);

  // 8. Create 8 Incidents
  const incidentsToInsert = [];
  for (let i = 0; i < 8; i++) {
    const zone = zones[i % zones.length]._id as mongoose.Types.ObjectId;
    const worker = workers[i % workers.length]._id as mongoose.Types.ObjectId;
    const alert = alerts[i % alerts.length]._id as mongoose.Types.ObjectId;
    incidentsToInsert.push(createIncident(`Incident Type ${i + 1}`, zone, officerId, worker, alert));
  }
  const incidents = await Incident.insertMany(incidentsToInsert);
  console.log(`✅ Seeded ${incidents.length} Incidents.`);

  // Write seeded-ids.json
  const seededIds: Record<string, string> = {};
  for (const zone of zones) {
    seededIds[zone.name] = (zone._id as mongoose.Types.ObjectId).toString();
  }
  const seededIdsPath = path.join(__dirname, "seeded-ids.json");
  await fs.writeFile(seededIdsPath, JSON.stringify(seededIds, null, 2), "utf-8");
  console.log(`✅ Wrote seeded zone IDs to ${seededIdsPath}`);

  console.log("🎉 Seeding completed successfully!");
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
