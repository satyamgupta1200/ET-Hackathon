from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.models.risk_models import IncidentContext, IncidentSummaryResponse, RootCauseResponse
from app.services.incident_summarizer import summarize_incident
from app.services.root_cause_agent import analyze_root_cause

router = APIRouter(prefix="/internal/v1/incidents", tags=["Incidents AI"], dependencies=[Depends(verify_internal_api_key)])

@router.post("/summarize", response_model=IncidentSummaryResponse)
async def summarize(context: IncidentContext):
  return await summarize_incident(context)

@router.post("/root-cause", response_model=RootCauseResponse)
def root_cause(payload: dict):
  description = payload.get("description", "")
  timeline = payload.get("timeline", [])
  maintenance = payload.get("maintenance", [])
  readings = payload.get("readings", [])
  return analyze_root_cause(description, timeline, maintenance, readings)
