import math
from app.models.risk_models import ScoredPoint

def analyze_trend(zone_id: str, scores_last_60min: list[ScoredPoint]) -> dict:
  if len(scores_last_60min) < 5:
    return {
      "slope": 0.0,
      "classification": "STABLE",
      "r2": 1.0
    }

  # Build x (indices) and y (scores)
  n = len(scores_last_60min)
  x = list(range(n))
  y = [p.score for p in scores_last_60min]

  sum_x = sum(x)
  sum_y = sum(y)
  sum_xx = sum(val * val for val in x)
  sum_yy = sum(val * val for val in y)
  sum_xy = sum(x[i] * y[i] for i in range(n))

  denominator = (n * sum_xx - sum_x * sum_x)
  if denominator == 0:
    return {
      "slope": 0.0,
      "classification": "STABLE",
      "r2": 1.0
    }

  slope = (n * sum_xy - sum_x * sum_y) / denominator
  intercept = (sum_y - slope * sum_x) / n

  # R2 Calculation
  mean_y = sum_y / n
  ss_tot = sum((val - mean_y) ** 2 for val in y)
  ss_res = sum((y[i] - (slope * x[i] + intercept)) ** 2 for i in range(n))

  r2 = 1.0 - (ss_res / ss_tot) if ss_tot > 0 else 1.0

  # Classification based on slope
  # e.g. RISING if slope > 0.5, RAPIDLY_RISING if slope > 1.5, FALLING if slope < -0.5
  if slope > 1.5:
    classification = "RAPIDLY_RISING"
  elif slope > 0.5:
    classification = "RISING"
  elif slope < -0.5:
    classification = "FALLING"
  else:
    classification = "STABLE"

  return {
    "slope": float(f"{slope:.4f}"),
    "classification": classification,
    "r2": float(f"{r2:.4f}")
  }

