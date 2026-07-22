# Judge Q&A Preparation Guide

Traceable, structured answers to potential questions from hackathon judges.

---

### Q1: How does this differ from a simple rules-based threshold alert system?
- **Answer**:
  - **Predictive Trends**: Instead of waiting for a threshold breach, our predictive engine runs linear regressions on historic telemetry sequences to warn safety teams minutes in advance.
  - **Compound Risk Detection**: SafeVision identifies interaction hazards (e.g., elevated vibration combined with overdue maintenance and active hot work permits) that individually remain within "green" safety ranges but collectively indicate high risk.
  - **Natural Explanations**: Gemini generates a human-readable risk narrative detailing *why* the zone is unsafe, saving critical reaction time.

### Q2: How does your RAG system avoid AI hallucinations?
- **Answer**:
  - **Strict Grounding**: The FAISS vector retriever provides specific chunks from ingested regulation files as context for compliance checks.
  - **Source Validation**: The compliance checker enforces validation parameters requiring Gemini to cite valid ingested clause IDs.
  - **Scope Restraints**: For out-of-scope queries, the Copilot falls back to generic safety templates rather than generating ungrounded facts.

### Q3: How would this system scale to thousands of active sensors?
- **Answer**:
  - **Targeted WebSockets**: Socket.io leverages room subscriptions so client browsers only receive real-time streams for their visible zone rather than global data.
  - **Archival Policies**: Old readings are regularly archived to keep MongoDB index sizes small.
  - **Cache Gating**: Zone risk scoring is cache-gated to avoid hitting the AI Engine on every single ingestion request.

### Q4: How is worker privacy handled with CCTV video feeds?
- **Answer**:
  - **Anonymity by Design**: YOLOv8 extracts bounding boxes for safety equipment (PPE) and zone boundaries without running facial recognition.
  - **Restricted Access**: Violation screenshots are stored securely in role-gated asset logs accessible only to authorized safety officers.
