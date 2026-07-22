import axios from "axios";
import { env } from "../config/env.js";

// AI_ENGINE_URL from env configuration (defaulting to http://localhost:8000 if not parsed)
const getBaseUrl = () => {
  return env.AI_ENGINE_URL || "http://localhost:8000";
};

export interface SensorInput {
  type: string;
  value: number;
  threshold_warning: number;
  threshold_critical: number;
}

export interface RiskScoreResponseData {
  score: number;
  level: string;
  narrative: string;
  contributingFactors: string[];
  trend: string;
  isPredictiveAlert: boolean;
  projectedTimeToCritical: number | null;
  breakdown: Record<string, number>;
}

export const riskEngineClient = {
  /**
   * scoreZone: call FastAPI risk score internal API with X-Internal-Api-Key header
   */
  scoreZone: async (zoneId: string, sensorSnapshots: SensorInput[]): Promise<RiskScoreResponseData | null> => {
    const start = Date.now();
    const apiKey = env.INTERNAL_API_KEY || "internal_api_key_secure_xyz";
    const url = `${getBaseUrl()}/internal/v1/risk/score`;

    const requestBody = {
      zone_id: zoneId,
      sensors: sensorSnapshots
    };

    try {
      const res = await axios.post<RiskScoreResponseData>(url, requestBody, {
        headers: {
          "X-Internal-Api-Key": apiKey
        },
        timeout: 5000 // 5 seconds timeout limit
      });

      const duration = Date.now() - start;
      console.log(`[RISK ENGINE] scoreZone call succeeded for zone ${zoneId} in ${duration}ms`);
      return res.data;
    } catch (err: any) {
      const duration = Date.now() - start;
      console.error(`[RISK ENGINE] error or timeout (>5s) for zone ${zoneId} after ${duration}ms:`, err.message);
      return null;
    }
  },

  proxyChat: async (userId: string, userRole: string, message: string, history: any[]): Promise<any> => {
    try {
      const payload = {
        sessionId: "session-" + userId,
        message,
        history: history.map(h => ({ role: h.role, content: h.content }))
      };

      const res = await axios.post(`${getBaseUrl()}/internal/v1/copilot/chat`, payload, {
        headers: { "X-Internal-Api-Key": env.INTERNAL_API_KEY || "internal_api_key_secure_xyz" }
      });
      return res.data;
    } catch (err: any) {
      console.error("❌ Failed to proxy chat to Safety Copilot:", err.message);
      return { reply: "I'm having trouble connecting to the Safety Copilot. Please try again later.", sources: [] };
    }
  },

  checkPermitCompliance: async (permitDetails: any): Promise<any> => {
    const start = Date.now();
    const apiKey = env.INTERNAL_API_KEY || "internal_api_key_secure_xyz";
    const url = `${getBaseUrl()}/internal/v1/permits/analyze`;

    // Map properties for AI engine endpoint
    const requestBody = {
      permit_id: permitDetails._id?.toString() || "",
      permit_type: permitDetails.type || "",
      zone_id: permitDetails.zoneId?.toString() || "",
      current_risk_score: 25.0, // fallback zone risk
      active_alert_count: 0 // active alerts count
    };

    try {
      const res = await axios.post(url, requestBody, {
        headers: {
          "X-Internal-Api-Key": apiKey
        },
        timeout: 30000 // 30 seconds timeout limit
      });

      const duration = Date.now() - start;
      console.log(`[PERMIT COMPLIANCE] compliance analysis completed in ${duration}ms`);
      return res.data;
    } catch (err: any) {
      const duration = Date.now() - start;
      console.error(`[PERMIT COMPLIANCE] compliance check failed or timed out (>30s) after ${duration}ms:`, err.message);
      return {
        riskFlags: ["Unable to complete AI analysis"],
        recommendation: "REVIEW",
        rationale: "Manual review required - AI analysis timed out or connection failed",
        violatedClauses: []
      };
    }
  },

  recomputeRisk: async (zoneId: string): Promise<void> => {
    console.log(`[RISK ENGINE] recomputeRisk request logged for zone ${zoneId}`);
  },

  getCurrentRisk: async (): Promise<any> => {
    // Return mock layout for simple health-checks
    return { overallRiskScore: 0.0, zones: [] };
  }
};
