# Database Schema Reference

This reference details the MongoDB collections used to track factory states, permits, alerts, and workers.

```mermaid
erDiagram
    USER {
        string id PK
        string email
        string passwordHash
        string name
        string role
        boolean isActive
    }
    ZONE {
        string id PK
        string name
        float riskWeight
        boolean requiresMask
        boolean isRestricted
    }
    SENSOR {
        string id PK
        string sensorId
        string type
        string zoneId FK
        string unit
    }
    PERMIT {
        string id PK
        string type
        string requesterId FK
        string zoneId FK
        string status
    }
    ALERT {
        string id PK
        string type
        string severity
        string zoneId FK
        string status
    }

    ZONE ||--o{ SENSOR : "monitors"
    USER ||--o{ PERMIT : "requests"
    ZONE ||--o{ PERMIT : "covers"
    ZONE ||--o{ ALERT : "fires_in"
```

## Collection Details

### 1. Users (`users`)
- **Fields**:
  - `email` (String, Unique, Index): Lowecase email address.
  - `passwordHash` (String): Bcrypt hash.
  - `role` (String): Role enum (`ADMIN`, `SAFETY_OFFICER`, `AUDITOR`, `WORKER`).
  - `isActive` (Boolean): Access toggle.

### 2. Zones (`zones`)
- **Fields**:
  - `name` (String): Zone descriptor.
  - `riskWeight` (Number): Hazard weighting multiplier.
  - `requiresMask` (Boolean): Compliance checks flags.
  - `isRestricted` (Boolean): Restricted area access flags.

### 3. Sensors (`sensors`)
- **Fields**:
  - `sensorId` (String, Unique, Index): Hardware identifier.
  - `type` (String): Sensor type enum (`GAS`, `TEMPERATURE`, `SMOKE`, etc.).
  - `zoneId` (ObjectId): Linked zone.
  - `unit` (String): Measurement units.
