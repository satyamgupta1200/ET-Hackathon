from app.models.risk_models import PermitAnalysisResponse
from app.services.gemini_client import gemini_client
from app.services.compliance_checker import analyze_compliance
from typing import Any

def analyze_permit(payload: Any) -> PermitAnalysisResponse:
  try:
    # Basic warning conditions
    risk_flags = []
    
    if payload.current_risk_score > 60.0:
      risk_flags.append("ELEVATED_ZONE_RISK")
    if payload.active_alert_count > 0:
      risk_flags.append("ACTIVE_ZONE_ALERTS")
      
    # Determine suggestion baseline recommendation
    if payload.active_alert_count > 0:
      recommendation = "REJECT_SUGGESTED"
      rationale = f"Active alerts detected in the requested zone. Industrial safety protocol blocks auto-approvals during incidents."
    elif payload.current_risk_score > 60.0:
      recommendation = "REVIEW"
      rationale = f"Elevated hazard levels reported. Recommended manual officer sign-off before commencing."
    else:
      recommendation = "APPROVE"
      rationale = "Sensors operational and zone telemetry displays nominal status indicators."

    # Gemini evaluation if enabled
    if gemini_client.enabled:
      try:
        prompt = (
          f"Analyze the safety of permit request type '{payload.permit_type}' in zone ID '{payload.zone_id}' "
          f"with current risk score {payload.current_risk_score} and active alert count {payload.active_alert_count}. "
          f"Return structured recommendations following standard formatting."
        )
        ai_res = gemini_client.generate_structured(prompt, PermitAnalysisResponse)
        if ai_res:
          # Ensure recommendation override doesn't auto-approve if alerts exist
          if payload.active_alert_count > 0 and ai_res.recommendation == "APPROVE":
            ai_res.recommendation = "REJECT_SUGGESTED"
            ai_res.riskFlags.append("ACTIVE_ZONE_ALERTS")
          return ai_res
      except Exception as ex:
        print(f"⚠️ Gemini failed, falling back to rule-based: {ex}")

    # Fallback to standard rule-based checks
    return PermitAnalysisResponse(
      riskFlags=risk_flags if risk_flags else ["Standard check completed"],
      recommendation=recommendation,
      rationale=rationale,
      complianceCheckResult={"compliant": True, "violatedClauses": []}
    )
  except Exception as e:
    print(f"⚠️ Permit Intelligence Agent completely failed: {e}")
    # Failsafe fallback object
    return PermitAnalysisResponse(
      riskFlags=["Unable to complete AI analysis"],
      recommendation="REVIEW",
      rationale="Manual review required - AI analysis unavailable due to server-side exceptions.",
      complianceCheckResult={"compliant": False, "violatedClauses": []}
    )
