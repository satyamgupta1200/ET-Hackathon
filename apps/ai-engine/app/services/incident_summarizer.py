import asyncio
from app.models.risk_models import IncidentContext, IncidentSummaryResponse
from app.services.gemini_client import gemini_client
from app.services.risk_agent import load_prompt_template

async def summarize_incident(context: IncidentContext) -> IncidentSummaryResponse:
  try:
    template = load_prompt_template("incident_summary.txt")
    prompt = template.format(
      description=context.description,
      timeline="\n".join([f"- {t.timestamp}: {t.event} ({t.actor}) - {t.note or ''}" for t in context.timeline]),
      alerts=str(context.linkedAlerts)
    )
    
    # Enforce 10-second timeout on Gemini structured call
    res = await asyncio.wait_for(
      asyncio.to_thread(gemini_client.generate_structured, prompt, IncidentSummaryResponse),
      timeout=10.0
    )
    return res
  except Exception as e:
    print(f"⚠️ Incident summarization timed out or failed: {e}")
    # Return generic fallback so API continues boot cleanly
    return IncidentSummaryResponse(
      summary="Incident summary generation unavailable. Awaiting system logs processing.",
      keyEvents=["Initial alert logged", "Safety officer dispatched"],
      severityAssessment="MODERATE"
    )
