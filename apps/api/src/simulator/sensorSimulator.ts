import mongoose from "mongoose";
import axios from "axios";
import { connectDB } from "../config/db.js";
import { Zone } from "../models/Zone.js";
import { Sensor } from "../models/Sensor.js";
import { Machine, MachineStatus } from "../models/Machine.js";
import { SENSOR_CONFIGS } from "./simulatorConfig.js";

const INGEST_URL = "http://localhost:4000/api/v1/sensors";
const TICK_INTERVAL_MS = 15000; // 15 seconds per tick to reduce API call volume

interface ActiveScenario {
  sensorType: string;
  targetValue: number;
  ticksRemaining: number;
}

class SensorSimulator {
  private timer: NodeJS.Timeout | null = null;
  private activeScenarios = new Map<string, ActiveScenario>(); // zoneId -> ActiveScenario
  private zoneIdMap = new Map<string, string>(); // zoneName -> zoneId
  private zonesInitialized = false;

  public async initializeZones() {
    try {
      const zoneNames = ["BoilerRoom", "ChemicalPlant", "ElectricalRoom", "Warehouse", "MainFloor"];
      const zones = await Zone.find({ name: { $in: zoneNames }, isArchived: false });
      
      this.zoneIdMap.clear();
      for (const zone of zones) {
        this.zoneIdMap.set(zone.name, zone._id.toString());
      }
      
      console.log(`✅ Simulator zone map loaded: ${JSON.stringify(Object.fromEntries(this.zoneIdMap))}`);
      this.zonesInitialized = true;

      for (const name of zoneNames) {
        if (!this.zoneIdMap.has(name)) {
          console.warn(`⚠️ Zone "${name}" not found in database — scenarios targeting it will skip.`);
        }
      }
    } catch (err: any) {
      console.error("❌ Database query for zones failed on startup:", err.message || err);
    }
  }

  /** Ensure zones are loaded, with retry */
  private async ensureZones(): Promise<void> {
    if (this.zonesInitialized && this.zoneIdMap.size > 0) return;
    await this.initializeZones();
  }

  public async start() {
    if (this.timer) return true;
    await this.initializeZones();
    console.log(`⏱️ Starting sensor telemetry simulator (tick every ${TICK_INTERVAL_MS / 1000}s)...`);
    this.timer = setInterval(() => this.tick(), TICK_INTERVAL_MS);
    return true;
  }

  public stop() {
    if (!this.timer) return false;
    clearInterval(this.timer);
    this.timer = null;
    console.log("🛑 Stopped sensor telemetry simulator loop.");
    return true;
  }

  /**
   * triggerScenario — NOW ASYNC. Properly awaits DB lookups.
   * Applies the scenario to the BoilerRoom zone (primary demo target).
   */
  public async triggerScenario(name: string): Promise<boolean> {
    console.log(`🚨 [SCENARIO TRIGGER] Received: ${name.toUpperCase()}`);
    
    // Ensure zone map is loaded
    await this.ensureZones();

    let boilerRoomId = this.zoneIdMap.get("BoilerRoom");

    // Direct DB fallback if still missing
    if (!boilerRoomId) {
      console.warn("⚠️ BoilerRoom not in zoneIdMap — performing direct DB lookup...");
      const zone = await Zone.findOne({ name: "BoilerRoom", isArchived: false });
      if (zone) {
        boilerRoomId = zone._id.toString();
        this.zoneIdMap.set("BoilerRoom", boilerRoomId);
        console.log(`✅ BoilerRoom resolved via DB: ${boilerRoomId}`);
      } else {
        console.error("❌ BoilerRoom zone does not exist in the database!");
        return false;
      }
    }

    const result = this.executeTrigger(name, boilerRoomId);
    console.log(`🚨 [SCENARIO TRIGGER] ${name.toUpperCase()} => executeTrigger returned ${result} for zone ${boilerRoomId}`);
    console.log(`🚨 [ACTIVE SCENARIOS] ${JSON.stringify(Object.fromEntries(this.activeScenarios))}`);
    return result;
  }

  private executeTrigger(name: string, zoneId: string): boolean {
    if (this.activeScenarios.has(zoneId)) {
      console.warn(`⚠️ Zone ${zoneId} already has an active scenario — skipping.`);
      return false;
    }

    const scenarioName = name.toUpperCase();
    if (scenarioName === "GAS_LEAK") {
      this.activeScenarios.set(zoneId, {
        sensorType: "GAS",
        targetValue: 95.0,   // well above critical threshold (~81 ppm)
        ticksRemaining: 8    // 8 ticks * 15s = 2 minutes of rising values
      });
    } else if (scenarioName === "MACHINE_OVERHEAT") {
      this.activeScenarios.set(zoneId, {
        sensorType: "TEMPERATURE",
        targetValue: 95.0,
        ticksRemaining: 8
      });
    } else if (scenarioName === "FIRE_OUTBREAK") {
      this.activeScenarios.set(zoneId, {
        sensorType: "SMOKE",
        targetValue: 0.95,
        ticksRemaining: 4
      });
    } else {
      console.warn(`⚠️ Unknown scenario type: ${scenarioName}`);
      return false;
    }

    console.log(`✅ [SCENARIO ACTIVE] ${scenarioName} injected into zone ${zoneId}`);
    return true;
  }

  private async tick() {
    try {
      const sensors = await Sensor.find({ isArchived: false });
      
      for (const sensor of sensors) {
        const zoneId = sensor.zoneId.toString();
        const type = sensor.type.toUpperCase();
        const cfg = SENSOR_CONFIGS[type] || { normalMin: 10, normalMax: 50, maxDelta: 2 };
        
        let val = sensor.lastReading?.value || (cfg.normalMin + cfg.normalMax) / 2;

        // Check if there is an active scenario for this zone/sensor
        const activeScenario = this.activeScenarios.get(zoneId);
        if (activeScenario && activeScenario.sensorType === type && activeScenario.ticksRemaining > 0) {
          // Rise value towards target aggressively
          const delta = (activeScenario.targetValue - val) / activeScenario.ticksRemaining;
          val += delta;
          activeScenario.ticksRemaining--;
          
          console.log(`📈 [SCENARIO TICK] ${type} in zone ${zoneId}: value=${val.toFixed(2)}, ticksLeft=${activeScenario.ticksRemaining}`);
          
          if (activeScenario.ticksRemaining <= 0) {
            this.activeScenarios.delete(zoneId);
            console.log(`✅ [SCENARIO COMPLETED] ${type} in zone ${zoneId} — value peaked at ${val.toFixed(2)}`);
          }
        } else {
          // Standard random walk
          const randomSign = Math.random() > 0.5 ? 1 : -1;
          val += randomSign * Math.random() * cfg.maxDelta;
          
          // Bound walk to configurable normal range
          val = Math.max(cfg.normalMin, Math.min(cfg.normalMax, val));

          // 2% Spike probability (reduced from 5% to lower alert noise)
          if (Math.random() < 0.02) {
            val = sensor.thresholds.critical * 1.1;
          }
        }

        // VIBRATION readings scale with linked machine status
        if (type === "VIBRATION") {
          const machine = await Machine.findOne({ zoneId, isArchived: false });
          if (machine) {
            if (machine.status === MachineStatus.DEGRADED) {
              val = val * 1.5 + Math.random() * 0.5;
            } else if (machine.status === MachineStatus.DOWN) {
              val = val * 2.5 + (Math.random() < 0.3 ? 2.0 : 0.0);
            }
          }
        }

        // Round to 2 decimal places
        val = parseFloat(val.toFixed(2));

        // POST reading to ingest URL
        axios.post(`${INGEST_URL}/${sensor.sensorId}/ingest`, {
          value: val,
          timestamp: new Date().toISOString()
        }).catch(() => {
          // Ignore connection errors if server is booting
        });
      }
    } catch (e: any) {
      console.error("❌ Error in simulator tick loop:", e.message);
    }
  }
}

export const sensorSimulator = new SensorSimulator();

// Check if running as a standalone node process
const isMain = process.argv[1] && (
  process.argv[1].endsWith("sensorSimulator.js") || 
  process.argv[1].endsWith("sensorSimulator.ts")
);

if (isMain) {
  connectDB().then(() => {
    sensorSimulator.start();
  });
}

