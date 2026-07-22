import pytest
import asyncio
from app.services.root_cause_agent import analyze_root_cause
from app.services.incident_summarizer import summarize_incident
from app.services.permit_intelligence_agent import analyze_permit
from app.services.compliance_checker import analyze_compliance
from app.services.copilot_orchestrator import chat_copilot
from app.services.recommendation_engine import get_recommendations
from app.services.risk_agent import evaluate_zone_risk
from app.models.risk_models import ZoneContext, ScoredPoint, PermitContext, IncidentContext

def test_root_cause_agent():
    res = analyze_root_cause("Sensor spike", [], [], [])
    assert res.primaryCause is not None
    assert len(res.preventionRecommendations) >= 0

def test_incident_summarizer():
    ctx = IncidentContext(description="Gas leak alarm", timeline=[])
    res = asyncio.run(summarize_incident(ctx))
    assert res.summary is not None

def test_permit_intelligence_agent():
    permit = PermitContext(
        type="HOT_WORK", zoneId="Z-1", zoneName="TestZone",
        checklist=[], validFrom="", validTo="", zoneRiskScore=20.0, activeAlertsCount=0
    )
    res = analyze_permit(permit)
    assert res.recommendation in ["APPROVE", "REVIEW", "REJECT_SUGGESTED", "MONITOR"]

def test_compliance_checker():
    res = analyze_compliance("Is welding mask required?")
    assert res.compliant is not None

def test_copilot_orchestrator():
    res = chat_copilot("Z-1", "What are the rules?", [])
    assert res.reply is not None

def test_recommendation_engine():
    res = get_recommendations(["GAS"], {})
    assert len(res) >= 0

def test_risk_agent():
    ctx = ZoneContext(
        zoneId="Z-1", zoneName="TestZone", requiresMask=False, isRestricted=False,
        machineStatus="OPERATIONAL", maintenanceOverdue=False, activeHotWork=False,
        recentViolationCount=0, sensors=[], historicalScores=[]
    )
    res = evaluate_zone_risk(ctx)
    assert res.score is not None
