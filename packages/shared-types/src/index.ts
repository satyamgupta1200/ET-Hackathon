export enum RiskLevel {
  SAFE = "SAFE",
  LOW = "LOW",
  MODERATE = "MODERATE",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

export enum AlertSeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

export enum PermitStatus {
  DRAFT = "DRAFT",
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  EXPIRED = "EXPIRED",
  CLOSED = "CLOSED"
}

export enum IncidentStatus {
  REPORTED = "REPORTED",
  INVESTIGATING = "INVESTIGATING",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED"
}

export enum UserRole {
  WORKER = "WORKER",
  SAFETY_OFFICER = "SAFETY_OFFICER",
  ADMIN = "ADMIN",
  AUDITOR = "AUDITOR"
}

export enum SensorType {
  GAS = "GAS",
  TEMPERATURE = "TEMPERATURE",
  HUMIDITY = "HUMIDITY",
  PRESSURE = "PRESSURE",
  SMOKE = "SMOKE",
  VIBRATION = "VIBRATION"
}
