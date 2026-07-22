# Sequence: Emergency Broadcast Notifications

```mermaid
sequenceDiagram
    participant A as Admin (Web Portal)
    participant API as Express API
    participant DB as MongoDB
    participant W as Connected Clients (Socket.io)
    participant N as SMS / Email Gateway

    A->>API: POST /api/v1/alerts/broadcast (Message + Targets)
    API->>DB: Create Emergency Alert Record
    API->>W: Emit 'emergency_broadcast' (JSON Payload)
    Note over W: Open Interstitial Dialog / Modal Popup
    API->>DB: Create NotificationLogs for all site users
    API->>N: Dispatch SMS and SMTP Emails
    API-->>A: 200 OK (Broadcast complete)
```
