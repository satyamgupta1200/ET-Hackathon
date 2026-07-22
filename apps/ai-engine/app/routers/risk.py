from fastapi import APIRouter, Depends, Header, HTTPException, status
from app.core.security import verify_internal_api_key
from app.models.risk_models import ZoneContext, RiskScoreResponse, RecommendationItem, SensorSnapshot, ScoredPoint
from app.services.risk_agent import evaluate_zone_risk
from app.services.recommendation_engine import get_recommendations
from app.services.risk_scoring import compute_zone_score
from app.services.trend_analyzer import analyze_trend
from app.services.predictive_alert_engine import should_raise_predictive
from app.services.gemini_client import gemini_client
from typing import List, Dict
from pydantic import BaseModel

router = APIRouter(prefix="/internal/v1/risk", tags=["Risk Metrics"])

# Body schema matching standard Express payload
class ExpressSensorInput(BaseModel):
    type: str
    value: float
    threshold_warning: float
    threshold_critical: float

class ExpressRiskScoreRequest(BaseModel):
    zone_id: str
    sensors: List[ExpressSensorInput]

@router.post("/score", response_model=RiskScoreResponse)
async def get_risk_score(
    payload: ExpressRiskScoreRequest,
    x_internal_api_key: str = Header(..., alias="X-Internal-Api-Key")
):
    # 1. Validate internal API Key
    await verify_internal_api_key(x_internal_api_key)

    # 2. Map payload into ZoneContext
    sensors_mapped = []
    for index, s in enumerate(payload.sensors):
        sensors_mapped.append(
            SensorSnapshot(
                sensorId=f"S-{index}",
                type=s.type,
                value=s.value,
                warningThreshold=s.threshold_warning,
                criticalThreshold=s.threshold_critical,
                timestamp=""
            )
        )

    context = ZoneContext(
        zoneId=payload.zone_id,
        zoneName=f"Zone {payload.zone_id}",
        requiresMask=False,
        isRestricted=False,
        machineStatus="OPERATIONAL",
        maintenanceOverdue=False,
        activeHotWork=False,
        recentViolationCount=0,
        sensors=sensors_mapped,
        historicalScores=[] # Empty list = STABLE
    )

    # 3. Base Score
    score_res = compute_zone_score(context)
    final_score = score_res.score
    
    # Standard level mapping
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

    # 4. Trend analysis (STABLE)
    trend_res = analyze_trend(context.zoneId, [])

    # 5. Predictive Alert evaluation
    pred_res = should_raise_predictive(final_score, trend_res)

    # 6. Gemini narrative generation or simple fallback narrative
    contributing_factors = []
    for s in context.sensors:
        if s.value >= s.warningThreshold:
            contributing_factors.append(f"Elevated {s.type} ({s.value})")
    
    if not contributing_factors:
        contributing_factors = ["Normal telemetry metrics"]

    narrative = f"Zone {payload.zone_id}: {final_level} risk detected based on sensor readings."
    try:
        if gemini_client.enabled:
            prompt = f"Write a short, concise sentence explaining that Zone {payload.zone_id} has a {final_level} risk level because of contributing factors: {', '.join(contributing_factors)}."
            gemini_narrative = gemini_client.generate_text(prompt)
            if gemini_narrative and len(gemini_narrative.strip()) > 0:
                narrative = gemini_narrative.strip()
    except Exception:
        pass

    return RiskScoreResponse(
        score=final_score,
        level=final_level,
        narrative=narrative,
        contributingFactors=contributing_factors[:3],
        trend=trend_res["classification"],
        isPredictiveAlert=pred_res["raise_alert"],
        projectedTimeToCritical=pred_res["projectedTimeToCritical"],
        breakdown=score_res.breakdown
    )

@router.post("/recommendations", response_model=List[RecommendationItem])
def get_risk_recommendations(payload: dict, x_internal_api_key: str = Header(..., alias="X-Internal-Api-Key")):
    verify_internal_api_key(x_internal_api_key)
    factors = payload.get("factors", [])
    context = payload.get("context", {})
    return get_recommendations(factors, context)
