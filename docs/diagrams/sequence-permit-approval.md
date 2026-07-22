# Sequence: Permit Submission & AI Compliance Verification

```mermaid
sequenceDiagram
    participant U as Safety Officer
    participant API as Express API
    participant DB as MongoDB
    participant AI as AI Engine (RAG + Gemini)

    U->>API: POST /api/v1/permits (Details)
    API->>DB: Save Permit (DRAFT)
    U->>API: POST /api/v1/permits/:id/submit
    API->>AI: POST /permits/analyze (Permit Context)
    Note over AI: RAG Search OSHA Regulations + Gemini compliance checks
    AI-->>API: Return PermitAnalysisResponse (REJECT_SUGGESTED / APPROVE)
    API->>DB: Save complianceCheckResult on Permit
    API-->>U: Return status (PENDING + compliance recommendations)
    
    alt Admin Approves Permit
        U->>API: POST /api/v1/permits/:id/approve
        Note over API: State Machine updates PENDING -> APPROVED
        API->>DB: Save Permit (APPROVED)
        API->>DB: Write AuditLog Entry
    end
```
