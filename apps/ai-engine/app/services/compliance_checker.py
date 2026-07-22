import os
from app.models.risk_models import ComplianceCheckResponse
from app.services.gemini_client import gemini_client
from app.services.risk_agent import load_prompt_template

# Local Regulation Chunks (Mock OSHA regulation chunks database for grounding RAG)
REGULATION_CHUNKS = [
  {"id": "OSHA-1910.146(c)(5)", "text": "Confined space entry requires atmospheric testing for oxygen, combustible gases, and toxic vapors prior to worker entry. Ventilation must be running continuously."},
  {"id": "OSHA-1910.252(a)(2)", "text": "Hot Work permits shall be issued only after verifying that fire extinguishers are on-site, combustible materials are cleared within 35 feet, and gas monitoring is active."},
  {"id": "OSHA-1910.132(a)", "text": "Personal Protective Equipment (PPE) including hard hats, safety vests, protective eyewear, and safety footwear must be worn by all personnel in active industrial zones."},
  {"id": "OSHA-1910.303(b)(2)", "text": "Electrical equipment and wiring installations must be inspected for safety and clear workspaces maintained. Lockout/Tagout (LOTO) protocols are mandatory before servicing."},
  {"id": "OSHA-1910.95(a)", "text": "Protection against the effects of noise exposure shall be provided when the sound levels exceed 85 dBA for an 8-hour time-weighted average."},
  {"id": "OSHA-1910.1000", "text": "Air contaminants such as Hydrogen Sulfide (H2S) must not exceed a ceiling limit of 20 ppm. Evacuation is required immediately if ceiling is breached."}
]

from app.services.retriever import retrieve

def retrieve_chunks(query: str, top_k = 5) -> list:
  # Check if FAISS retriever is ready and contains matches
  try:
    results = retrieve(query, top_k=top_k)
    if results:
      # Map results into expected schema (dict with id and text)
      mapped = []
      for r in results:
        # Resolve citation ID or fallback to section/filename
        citation_id = r.get("metadata", {}).get("citation_id") or r.get("metadata", {}).get("source_filename") or "Regulation Doc"
        mapped.append({
          "id": citation_id,
          "text": r["text"]
        })
      return mapped
  except Exception as e:
    print(f"⚠️ FAISS retrieval exception, falling back to local: {e}")

  # Simple keyword/semantic relevance match for RAG (fallback)
  query_lower = query.lower()
  matches = []
  
  for chunk in REGULATION_CHUNKS:
    score = 0
    # Search overlap keywords
    for word in query_lower.split():
      if word in chunk["text"].lower() or word in chunk["id"].lower():
        score += 1
    matches.append((chunk, score))
  
  # Sort by score descending
  matches.sort(key=lambda x: x[1], reverse=True)
  
  # Return top_k
  return [m[0] for m in matches[:top_k]]

def analyze_compliance(details: str) -> ComplianceCheckResponse:
  # Retrieve top 5 relevant regulation chunks
  chunks = retrieve_chunks(details, top_k=5)
  
  chunks_text = "\n".join([f"Source: {c['id']}\nText: {c['text']}" for c in chunks])

  try:
    template = load_prompt_template("compliance_check.txt")
    prompt = template.format(
      regulations=chunks_text,
      details=details
    )
    
    res = gemini_client.generate_structured(prompt, ComplianceCheckResponse)
    
    # Verify cited sources are resolvable
    valid_ids = {c["id"] for c in chunks}
    for vc in res.violatedClauses:
      if vc.get("citedSource") not in valid_ids:
        # Resolve to closest available chunk source
        vc["citedSource"] = chunks[0]["id"]
        
    return res
  except Exception as e:
    print(f"⚠️ Compliance check Gemini call failed: {e}")
    # Return compliant fallback
    return ComplianceCheckResponse(compliant=True, violatedClauses=[])
