import { sensorSimulator } from "./sensorSimulator.js";

export async function injectScenario(name: string): Promise<boolean> {
  return sensorSimulator.triggerScenario(name);
}
