from fastapi import APIRouter, Depends, Header
from app.core.security import verify_internal_api_key
from app.models.risk_models import PermitAnalysisResponse, ComplianceCheckResponse
from app.services.permit_intelligence_agent import analyze_permit
from app.services.compliance_checker import analyze_compliance
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

router = APIRouter(tags=["Permits & Compliance"])

# Update payload validation to match Express client format
class ExpressPermitAnalyzeRequest(BaseModel):
    permit_id: str
    permit_type: str
    zone_id: str
    current_risk_score: float
    active_alert_count: int

@router.post("/internal/v1/permits/analyze", response_model=PermitAnalysisResponse)
async def analyze_permit_endpoint(
    payload: ExpressPermitAnalyzeRequest,
    x_internal_api_key: str = Header(..., alias="X-Internal-Api-Key")
):
    # Verify the internal credential API key
    await verify_internal_api_key(x_internal_api_key)

    # Call the service implementation passing mapped payload details
    return analyze_permit(payload)

# Register internal/v1/compliance/check endpoint
@router.post("/internal/v1/compliance/check", response_model=ComplianceCheckResponse)
async def check_compliance_endpoint(
    payload: dict,
    x_internal_api_key: str = Header(..., alias="X-Internal-Api-Key")
):
    await verify_internal_api_key(x_internal_api_key)
    details = payload.get("details", "")
    return analyze_compliance(details)
