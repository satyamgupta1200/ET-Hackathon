export interface SensorConfig {
  normalMin: number;
  normalMax: number;
  maxDelta: number;
}

export const SENSOR_CONFIGS: Record<string, SensorConfig> = {
  GAS: {
    normalMin: 5.0,
    normalMax: 25.0,
    maxDelta: 1.5
  },
  TEMPERATURE: {
    normalMin: 20.0,
    normalMax: 40.0,
    maxDelta: 2.0
  },
  SMOKE: {
    normalMin: 0.05,
    normalMax: 0.35,
    maxDelta: 0.05
  },
  PRESSURE: {
    normalMin: 95.0,
    normalMax: 105.0,
    maxDelta: 1.0
  },
  HUMIDITY: {
    normalMin: 30.0,
    normalMax: 70.0,
    maxDelta: 3.0
  },
  VIBRATION: {
    normalMin: 0.1,
    normalMax: 1.5,
    maxDelta: 0.2
  }
};
