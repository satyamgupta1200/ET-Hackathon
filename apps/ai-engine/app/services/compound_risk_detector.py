from app.models.risk_models import ZoneContext

def apply_compound_risk_rules(context: ZoneContext, base_score: float) -> tuple[float, list[str]]:
  bonus = 0.0
  reasons = []

  # Helpers to evaluate sensor deviations
  def is_sensor_elevated(sensor_type: str) -> bool:
    for s in context.sensors:
      if s.type.upper() == sensor_type.upper():
        # Deviation calculation
        if s.warningThreshold < s.criticalThreshold:
          dev = (s.value - s.warningThreshold) / (s.criticalThreshold - s.warningThreshold)
          if dev >= 0.5:
            return True
        elif s.value >= s.criticalThreshold:
          return True
    return False

  # 1. Rationale: Elevated vibrations combined with overdue maintenance schedules during high-heat operations
  # (Hot Work) poses extreme machine friction/ignition risks.
  if is_sensor_elevated("VIBRATION") and context.maintenanceOverdue and context.activeHotWork:
    bonus += 15.0
    reasons.append("Vibration Elevated + Maintenance Overdue + Hot Work Permit (+15pts)")

  # 2. Rationale: High concentration gas accumulation in a restricted area raises potential explosion risk
  # and indicates possible worker exposure where access controls should prevent occupancy.
  if is_sensor_elevated("GAS") and context.isRestricted:
    bonus += 20.0
    reasons.append("Elevated Gas levels in Restricted Area (+20pts)")

  # 3. Rationale: Concurrent heat spikes (high temperature) and particulate matter detection (smoke)
  # are definitive precursors to active fire outbreaks.
  if is_sensor_elevated("TEMPERATURE") and is_sensor_elevated("SMOKE"):
    bonus += 25.0
    reasons.append("High Temperature and Smoke detected: Fire Precursor (+25pts)")

  # Cap bonus at +30 points max
  applied_bonus = min(30.0, bonus)
  final_score = min(100.0, base_score + applied_bonus)

  return final_score, reasons
