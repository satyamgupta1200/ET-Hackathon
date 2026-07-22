# Sequence: Sensor Ingestion to Alert Flow

```mermaid
sequenceDiagram
    participant S as IoT Sensor
    participant API as Express API
    participant DB as MongoDB
    participant AI as AI Engine (FastAPI)
    participant W as Web Client (Socket.io)

    S->>API: POST /api/v1/sensors/:id/ingest
    API->>DB: Save SensorReading
    API->>AI: POST /risk/score (Zone Context)
    AI-->>API: Return ScoredResult
    API->>DB: Update Zone Risk Score & Level
    
    alt Score > Critical Threshold
        API->>DB: Create Alert (CRITICAL)
        API->>W: Emit 'new_alert' / 'risk_update'
        Note over W: Ring Alarm / Update Dashboard Grid
    end
    API-->>S: 200 OK (Ingest complete)
```
