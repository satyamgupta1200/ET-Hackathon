import math
from app.models.risk_models import ZoneContext, ScoringResult

TYPE_WEIGHTS = {
  "GAS": 0.35,
  "TEMPERATURE": 0.20,
  "SMOKE": 0.25,
  "PRESSURE": 0.10,
  "HUMIDITY": 0.05,
  "VIBRATION": 0.15
}

def compute_zone_score(context: ZoneContext) -> ScoringResult:
  # 1. Sensor Deviation Calculations
  sensor_scores = {}
  weighted_deviation_sum = 0.0
  total_weight = 0.0

  for s in context.sensors:
    weight = TYPE_WEIGHTS.get(s.type.upper(), 0.10)
    total_weight += weight

    # Normalized deviation: 0 if below warning, 1 if above critical, linear interpolation in between
    if s.warningThreshold >= s.criticalThreshold:
      deviation = 1.0 if s.value >= s.criticalThreshold else 0.0
    else:
      if s.value <= s.warningThreshold:
        deviation = 0.0
      elif s.value >= s.criticalThreshold:
        deviation = 1.0
      else:
        deviation = (s.value - s.warningThreshold) / (s.criticalThreshold - s.warningThreshold)

    weighted_deviation_sum += weight * deviation
    sensor_scores[s.sensorId] = parseFloat(weight * deviation * 50)

  # Scale sensor contribution to max 50 points
  sensor_contribution = (weighted_deviation_sum / total_weight * 50) if total_weight > 0 else 0.0

  # 2. Machine Penalty
  machine_penalty = 0.0
  m_status = context.machineStatus.upper()
  if m_status == "DEGRADED":
    machine_penalty = 10.0
  elif m_status == "DOWN":
    machine_penalty = 20.0

  # 3. Violation Penalty (with decay calculation)
  # For simplicity, each recent violation adds 5 points, capped at 15 points
  violation_penalty = min(15.0, context.recentViolationCount * 5.0)

  # Calculate base score (Max 100)
  score = sensor_contribution + machine_penalty + violation_penalty
  score = max(0.0, min(100.0, score))

  # Risk Level Assignment
  # SAFE 0-20, LOW 21-40, MODERATE 41-60, HIGH 61-80, CRITICAL 81-100
  if score <= 20:
    level = "SAFE"
  elif score <= 40:
    level = "LOW"
  elif score <= 60:
    level = "MODERATE"
  elif score <= 80:
    level = "HIGH"
  else:
    level = "CRITICAL"

  breakdown = {
    "sensor_contribution": parseFloat(sensor_contribution),
    "machine_penalty": machine_penalty,
    "violation_penalty": violation_penalty
  }

  return ScoringResult(score=parseFloat(score), level=level, breakdown=breakdown)

def parseFloat(val: float) -> float:
  return float(f"{val:.2f}")
