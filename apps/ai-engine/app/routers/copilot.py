from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.models.risk_models import CopilotChatRequest, CopilotResponse
from app.services.copilot_orchestrator import chat_copilot

router = APIRouter(prefix="/internal/v1/copilot", tags=["Safety Copilot"], dependencies=[Depends(verify_internal_api_key)])

@router.post("/chat", response_model=CopilotResponse)
def copilot_chat_endpoint(payload: CopilotChatRequest):
  return chat_copilot(payload.sessionId, payload.message, payload.history)
