import os
import time
from app.models.risk_models import ZoneContext, RiskScoreResponse
from app.services.risk_scoring import compute_zone_score
from app.services.compound_risk_detector import apply_compound_risk_rules
from app.services.trend_analyzer import analyze_trend
from app.services.predictive_alert_engine import should_raise_predictive
from app.services.gemini_client import gemini_client

# Prompts directory path
PROMPTS_DIR = os.path.join(os.path.dirname(__file__), "..", "prompts")

def load_prompt_template(filename: str) -> str:
  with open(os.path.join(PROMPTS_DIR, filename), "r", encoding="utf-8") as f:
    return f.read()

# Narrative Cache: zone_id -> (narrative, timestamp)
narrative_cache = {}

def get_narrative(zone_id: str, zone_name: str, score: float, level: str, factors: list[str]) -> str:
  now = time.time()
  if zone_id in narrative_cache:
    cached_text, timestamp = narrative_cache[zone_id]
    if now - timestamp < 120.0:
      return cached_text

  try:
    template = load_prompt_template("risk_narrative.txt")
    prompt = template.format(
      zone_name=zone_name,
      score=score,
      level=level,
      factors=", ".join(factors)
    )
    
    narrative = gemini_client.generate_text(prompt)
    narrative_cache[zone_id] = (narrative, now)
    return narrative
  except Exception as e:
    print(f"⚠️ Gemini narrative generation failed: {e}")
    # Generic fallback narrative
    return f"Surveillance telemetry for {zone_name} is currently evaluating at {level} risk level. Operational parameters are within acceptable bands."

def evaluate_zone_risk(context: ZoneContext) -> RiskScoreResponse:
  # 1. Base Score
  score_res = compute_zone_score(context)

  # 2. Compound Risk Rules
  final_score, compound_reasons = apply_compound_risk_rules(context, score_res.score)

  # Update level based on compound score
  if final_score <= 20:
    final_level = "SAFE"
  elif final_score <= 40:
    final_level = "LOW"
  elif final_score <= 60:
    final_level = "MODERATE"
  elif final_score <= 80:
    final_level = "HIGH"
  else:
    final_level = "CRITICAL"

  # 3. Trend analysis
  trend_res = analyze_trend(context.zoneId, context.historicalScores)

  # 4. Predictive evaluation
  pred_res = should_raise_predictive(final_score, trend_res)

  # 5. Narrative & Contributing Factors (Top 3)
  factors = []
  for s in context.sensors:
    if s.warningThreshold < s.criticalThreshold:
      dev = (s.value - s.warningThreshold) / (s.criticalThreshold - s.warningThreshold)
      if dev > 0.0:
        factors.append(f"Elevated {s.type} ({s.value})")

  
  if context.machineStatus.upper() != "OPERATIONAL":
    factors.append(f"Machine Status: {context.machineStatus}")
  if context.maintenanceOverdue:
    factors.append("Machine maintenance schedule overdue")
  
  factors.extend(compound_reasons)
  top_factors = factors[:3]
  if not top_factors:
    top_factors = ["Normal telemetry metrics"]

  narrative = get_narrative(context.zoneId, context.zoneName, final_score, final_level, top_factors)

  return RiskScoreResponse(
    score=final_score,
    level=final_level,
    narrative=narrative,
    contributingFactors=top_factors,
    trend=trend_res["classification"],
    isPredictiveAlert=pred_res["raise_alert"],
    projectedTimeToCritical=pred_res["projectedTimeToCritical"],
    breakdown=score_res.breakdown
  )
