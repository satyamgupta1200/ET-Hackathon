from typing import List
from pydantic import RootModel
from app.models.risk_models import RecommendationItem
from app.services.gemini_client import gemini_client
from app.services.risk_agent import load_prompt_template

class RecommendationList(RootModel):
  root: List[RecommendationItem]

STATIC_RECOMMENDATIONS = {
  "GAS": RecommendationItem(
    action="Evacuate zone immediately and activate emergency exhaust fans.",
    priority="HIGH",
    rationale="Critical gas/chemical concentrations detected in telemetry snapshot."
  ),
  "SMOKE": RecommendationItem(
    action="Trigger localized fire suppression sprinklers and sound site alarms.",
    priority="HIGH",
    rationale="Pre-fire smoke markers indicate ignition presence."
  ),
  "TEMPERATURE": RecommendationItem(
    action="Shut down machinery and inspect localized water cooling systems.",
    priority="MEDIUM",
    rationale="Machinery thermal thresholds crossed warning levels."
  ),
  "VIBRATION": RecommendationItem(
    action="Suspend operations on machine for bearing alignment checks.",
    priority="MEDIUM",
    rationale="Vibration telemetry indicates mechanical stress."
  )
}

def get_recommendations(factors: List[str], context: dict) -> List[RecommendationItem]:
  try:
    template = load_prompt_template("recommendation.txt")
    prompt = template.format(
      factors=", ".join(factors),
      context=str(context)
    )
    
    # Generate structured JSON output via Pydantic model
    res = gemini_client.generate_structured(prompt, RecommendationList)
    return res.root
  except Exception as e:
    print(f"⚠️ Recommendation engine Gemini call failed: {e}. Running static rules fallback...")
    
    # Fallback to static mapping based on factors matching keys
    recommendations = []
    for f in factors:
      f_upper = f.upper()
      matched = False
      for key, rec in STATIC_RECOMMENDATIONS.items():
        if key in f_upper:
          recommendations.append(rec)
          matched = True
      if not matched:
        recommendations.append(RecommendationItem(
          action="Review zone operations and verify PPE equipment usage.",
          priority="LOW",
          rationale=f"Risk factor '{f}' requires visual audit check."
        ))
    return recommendations[:3]
