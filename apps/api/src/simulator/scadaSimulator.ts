import mongoose from "mongoose";
import axios from "axios";
import { connectDB } from "../config/db.js";
import { Zone } from "../models/Zone.js";
import { Sensor } from "../models/Sensor.js";
import { env } from "../config/env.js";

const SNAPSHOT_URL = "http://localhost:4000/api/v1/scada/snapshot";

class ScadaSimulator {
  private timer: NodeJS.Timeout | null = null;
  private zoneIdMap = new Map<string, string>(); // zoneName -> zoneId

  public async initializeZones() {
    try {
      const zoneNames = ["BoilerRoom", "ChemicalPlant", "ElectricalRoom", "Warehouse", "MainFloor"];
      const zones = await Zone.find({ name: { $in: zoneNames }, isArchived: false });
      
      this.zoneIdMap.clear();
      for (const zone of zones) {
        this.zoneIdMap.set(zone.name, zone._id.toString());
      }
      
      for (const name of zoneNames) {
        if (!this.zoneIdMap.has(name)) {
          throw new Error(`Required zone "${name}" not found in database.`);
        }
      }
    } catch (err: any) {
      console.error("❌ Database query for zones failed on startup:", err.message || err);
      process.exit(1);
    }
  }

  public async start() {
    if (this.timer) return;
    await this.initializeZones();
    console.log("⏱️ Starting standalone SCADA aggregate snapshot simulator loop...");
    this.timer = setInterval(() => this.tick(), 30000); // Every 30 seconds
  }

  public stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    console.log("🛑 Stopped SCADA simulator loop.");
  }

  private async tick() {
    try {
      const zones = await Zone.find({ isArchived: false });
      const zoneSnapshots = [];

      for (const zone of zones) {
        const sensors = await Sensor.find({ zoneId: zone._id, isArchived: false });
        
        if (sensors.length === 0) continue;

        // Group by sensor type and calculate averages
        const typeGroups: Record<string, { sum: number; count: number; unit: string }> = {};

        for (const s of sensors) {
          if (!s.lastReading) continue;
          
          const type = s.type;
          if (!typeGroups[type]) {
            typeGroups[type] = { sum: 0, count: 0, unit: s.unit };
          }
          typeGroups[type].sum += s.lastReading.value;
          typeGroups[type].count += 1;
        }

        const metrics = Object.entries(typeGroups).map(([type, stats]) => ({
          type,
          averageValue: parseFloat((stats.sum / stats.count).toFixed(2)),
          unit: stats.unit
        }));

        if (metrics.length > 0) {
          zoneSnapshots.push({
            zoneId: zone._id,
            zoneName: zone.name,
            metrics
          });
        }
      }

      if (zoneSnapshots.length > 0) {
        // Authenticate with seeded Admin credentials to get token
        const loginRes = await axios.post("http://localhost:4000/api/v1/auth/login", {
          email: "admin@safevision.ai",
          password: "SafeVision@123"
        });
        const token = loginRes.data?.data?.accessToken;

        if (token) {
          await axios.post(SNAPSHOT_URL, {
            zones: zoneSnapshots
          }, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          console.log("📊 SCADA Aggregate Snapshot POSTed successfully.");
        }
      }
    } catch (e: any) {
      console.error("❌ Error in SCADA snapshot loop:", e.message);
    }
  }
}

export const scadaSimulator = new ScadaSimulator();

// Check if running as a standalone node process
const isMain = process.argv[1] && (
  process.argv[1].endsWith("scadaSimulator.js") || 
  process.argv[1].endsWith("scadaSimulator.ts")
);

if (isMain) {
  connectDB().then(() => {
    scadaSimulator.start();
  });
}
