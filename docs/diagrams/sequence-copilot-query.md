# Sequence: AI Safety Copilot Query Interface

```mermaid
sequenceDiagram
    participant U as User (Frontend)
    participant API as Express API
    participant DB as MongoDB
    participant AI as AI Engine (Intent + FAISS + Gemini)

    U->>API: POST /api/v1/chat/message (Query)
    API->>DB: Fetch ChatSession History
    API->>AI: POST /internal/v1/copilot/chat
    Note over AI: Classify Intent -> Regulation / Risk / Incident
    alt Regulation Question
        AI->>AI: Query FAISS Vector Store Index
        AI->>AI: Run Gemini using Regulations Context
    end
    AI-->>API: Return CopilotResponse (reply + citation sources)
    API->>DB: Append Query/Response to ChatSession
    API-->>U: Return Answer with Citation Chips
```
