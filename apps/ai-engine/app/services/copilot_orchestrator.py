from app.models.risk_models import CopilotResponse, ChatMessagePayload, IncidentContext, IncidentTimelineItem
from app.services.gemini_client import gemini_client
from app.services.compliance_checker import retrieve_chunks
from app.services.risk_agent import load_prompt_template

# Local cache for session history context
session_history = {}

import traceback
import logging

logger = logging.getLogger(__name__)

def classify_intent(message: str) -> str:
  prompt = f"""
  You are an intent classifier. Categorize the user message into exactly one of:
  - 'regulation_question' (if asking about safety regulations, OSHA standards, compliance, rules)
  - 'incident_query' (if asking about incident details, what happened, timeline, accidents)
  - 'risk_status' (if asking about current risk scores, active alerts, plant health, zone status)
  - 'general' (all other queries, greetings, questions)
  
  User message: "{message}"
  Intent:"""
  
  try:
    if not gemini_client.enabled:
      return "general"
    res = gemini_client.generate_text(prompt).strip().lower()
    if "regulation_question" in res:
      return "regulation_question"
    elif "incident_query" in res:
      return "incident_query"
    elif "risk_status" in res:
      return "risk_status"
    else:
      return "general"
  except Exception as e:
    logger.error(f"❌ Classify intent exception, defaulting to 'general': {e}\n{traceback.format_exc()}")
    return "general"

def chat_copilot(session_id: str, message: str, history: list[ChatMessagePayload]) -> CopilotResponse:
  try:
    # Classify intent
    intent = classify_intent(message)
    print(f"🤖 Copilot Message Classified: '{intent}' for session '{session_id}'")

    # Format history
    hist_text = ""
    for m in history[-10:]:  # Maintain last 10 turns context
      hist_text += f"\n- {m.role}: {m.content}"

    if intent == "regulation_question":
      # 1. RAG retrieval of OSHA clauses
      chunks = retrieve_chunks(message, top_k=3)
      chunks_text = "\n".join([f"Source {c['id']}: {c['text']}" for c in chunks])
      sources = [c["id"] for c in chunks]

      prompt = f"""
      You are the Safety Copilot regulations assistant. Answer the user query using the following safety regulations text context:
      {chunks_text}
      
      User Query: {message}
      Chat History: {hist_text}
      """
      
      reply = gemini_client.generate_text(prompt)
      return CopilotResponse(reply=reply, sources=sources)

    elif intent == "risk_status":
      # 2. Return general risk status narrative
      sources = ["SafeVision AI Risk Engine"]
      prompt = f"""
      You are the Safety Copilot risk assessment assistant. Give the user an overview of active risk factors.
      User Query: {message}
      """
      reply = gemini_client.generate_text(prompt)
      return CopilotResponse(reply=reply, sources=sources)

    elif intent == "incident_query":
      # 3. Compile timeline summaries
      sources = ["Incident Logging Database"]
      prompt = f"""
      You are the Safety Copilot incident investigation assistant.
      User Query: {message}
      Chat History: {hist_text}
      """
      reply = gemini_client.generate_text(prompt)
      return CopilotResponse(reply=reply, sources=sources)

    else:
      # 4. General Q&A
      sources = ["General Safety Guidelines"]
      try:
        template = load_prompt_template("copilot_general.txt")
        prompt = template.format(message=message, history=hist_text)
        reply = gemini_client.generate_text(prompt)
        return CopilotResponse(reply=reply, sources=sources)
      except Exception as e:
        print(f"❌ Gemini general chatbot exception: {e}")
        reply = f"Hello! I am your safety copilot assistant. How can I help you ensure work safety today? (General response fallback)"
        return CopilotResponse(reply=reply, sources=sources)
  except Exception as ex:
    logger.error(f"❌ Exception in copilot orchestrator chat method: {ex}\n{traceback.format_exc()}")
    return CopilotResponse(
      reply="I'm having trouble processing that. Please try again.",
      sources=[]
    )
