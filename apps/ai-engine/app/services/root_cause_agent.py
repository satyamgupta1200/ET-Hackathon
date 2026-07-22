from app.models.risk_models import RootCauseResponse
from app.services.gemini_client import gemini_client
from app.services.risk_agent import load_prompt_template

def analyze_root_cause(
  description: str,
  timeline: list,
  maintenance: list,
  readings: list
) -> RootCauseResponse:
  try:
    template = load_prompt_template("root_cause.txt")
    prompt = template.format(
      description=description,
      timeline=str(timeline),
      maintenance=str(maintenance),
      readings=str(readings)
    )
    
    res = gemini_client.generate_structured(prompt, RootCauseResponse)
    return res
  except Exception as e:
    print(f"⚠️ Root Cause Analyst Gemini call failed: {e}")
    return RootCauseResponse(
      primaryCause="Unidentified hardware malfunction triggering automated alerts.",
      contributingConditions=[
        {"condition": "Sensor readings spikes detected", "supportingSignal": "Sensor log anomaly"}
      ],
      preventionRecommendations=["Schedule preventive mechanical diagnostic audit."]
    )
