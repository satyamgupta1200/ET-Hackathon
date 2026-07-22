from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class SensorSnapshot(BaseModel):
  sensorId: str
  type: str
  value: float
  warningThreshold: float
  criticalThreshold: float
  timestamp: str

class ScoredPoint(BaseModel):
  timestamp: str
  score: float

class ZoneContext(BaseModel):
  zoneId: str
  zoneName: str
  requiresMask: bool
  isRestricted: bool
  machineStatus: str  # OPERATIONAL, DEGRADED, DOWN
  maintenanceOverdue: bool
  activeHotWork: bool
  recentViolationCount: int
  sensors: List[SensorSnapshot]
  historicalScores: List[ScoredPoint] = []

class ScoringResult(BaseModel):
  score: float
  level: str
  breakdown: Dict[str, float]

class RiskScoreResponse(BaseModel):
  score: float
  level: str
  narrative: str
  contributingFactors: List[str]
  trend: str
  isPredictiveAlert: bool
  projectedTimeToCritical: Optional[float] = None
  breakdown: Dict[str, float]

class RecommendationItem(BaseModel):
  action: str
  priority: str  # HIGH, MEDIUM, LOW
  rationale: str

class IncidentTimelineItem(BaseModel):
  event: str
  actor: str
  timestamp: str
  note: Optional[str] = None

class IncidentContext(BaseModel):
  description: str
  timeline: List[IncidentTimelineItem]
  linkedAlerts: List[Dict[str, Any]] = []

class IncidentSummaryResponse(BaseModel):
  summary: str
  keyEvents: List[str]
  severityAssessment: str

class ConditionItem(BaseModel):
  condition: str
  supportingSignal: str

class RootCauseResponse(BaseModel):
  primaryCause: str
  contributingConditions: List[ConditionItem]
  preventionRecommendations: List[str]

class PermitContext(BaseModel):
  type: str
  zoneId: str
  zoneName: str
  checklist: List[Dict[str, Any]]
  validFrom: str
  validTo: str
  zoneRiskScore: float
  activeAlertsCount: int

class PermitAnalysisResponse(BaseModel):
  riskFlags: List[str]
  recommendation: str  # APPROVE, REVIEW, REJECT_SUGGESTED
  rationale: str
  complianceCheckResult: Optional[Dict[str, Any]] = None

class ComplianceCheckResponse(BaseModel):
  compliant: bool
  violatedClauses: List[Dict[str, str]]  # clause, citedSource

class ChatMessagePayload(BaseModel):
  role: str
  content: str

class CopilotChatRequest(BaseModel):
  sessionId: str
  message: str
  history: List[ChatMessagePayload] = []

class CopilotResponse(BaseModel):
  reply: str
  sources: List[str]
