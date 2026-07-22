import { fork } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log("🚀 Starting SafeVision AI Sensor & SCADA Simulator Processes...");

const sensorProcess = fork(path.join(__dirname, "sensorSimulator.ts"), [], {
  execArgv: ["--import", "tsx"]
});

const scadaProcess = fork(path.join(__dirname, "scadaSimulator.ts"), [], {
  execArgv: ["--import", "tsx"]
});

sensorProcess.on("exit", (code) => {
  console.log(`🛑 Sensor simulator exited with code ${code}`);
  scadaProcess.kill();
  process.exit(code || 0);
});

scadaProcess.on("exit", (code) => {
  console.log(`🛑 SCADA simulator exited with code ${code}`);
  sensorProcess.kill();
  process.exit(code || 0);
});
