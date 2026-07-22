def should_raise_predictive(
  current_score: float,
  trend_result: dict,
  threshold_critical = 80.0,
  window_minutes = 10.0
) -> dict:
  slope = trend_result.get("slope", 0.0)
  classification = trend_result.get("classification", "STABLE")

  if classification not in ["RISING", "RAPIDLY_RISING"] or slope <= 0:
    return {
      "raise_alert": False,
      "projectedTimeToCritical": None,
      "rationale": "Trend is stable or declining; no critical threshold breach projected."
    }

  # Calculate projected time to critical score in minutes (assuming 1 index point = 1 minute for simplicity)
  time_to_crit = (threshold_critical - current_score) / slope
  
  if time_to_crit < 0:
    # Already crossed critical
    return {
      "raise_alert": True,
      "projectedTimeToCritical": 0.0,
      "rationale": f"Current risk score of {current_score} has already breached the critical threshold of {threshold_critical}."
    }

  if time_to_crit <= window_minutes:
    return {
      "raise_alert": True,
      "projectedTimeToCritical": float(f"{time_to_crit:.2f}"),
      "rationale": f"Risk score is rising at {slope}/min. Projected critical threshold breach in {time_to_crit:.1f} minutes (under 10min limit)."
    }

  return {
    "raise_alert": False,
    "projectedTimeToCritical": float(f"{time_to_crit:.2f}"),
    "rationale": f"Risk score is rising, but projected critical breach is in {time_to_crit:.1f} minutes, which is outside the alert window."
  }
