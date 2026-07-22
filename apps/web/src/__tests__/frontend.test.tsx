import { describe, it, expect } from "vitest";
import { scoreToLevel, riskColor, riskLabel } from "../lib/risk.js";
import { RiskLevel } from "shared-types";
import * as z from "zod";

// 1. Zod schema definition for test
const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  role: z.enum(["ADMIN", "SAFETY_OFFICER", "AUDITOR", "WORKER"])
});

describe("Frontend Unit Tests", () => {
  describe("Risk Helpers", () => {
    it("converts risk scores to correct levels", () => {
      expect(scoreToLevel(0)).toBe(RiskLevel.SAFE);
      expect(scoreToLevel(20)).toBe(RiskLevel.SAFE);
      expect(scoreToLevel(21)).toBe(RiskLevel.LOW);
      expect(scoreToLevel(40)).toBe(RiskLevel.LOW);
      expect(scoreToLevel(41)).toBe(RiskLevel.MODERATE);
      expect(scoreToLevel(60)).toBe(RiskLevel.MODERATE);
      expect(scoreToLevel(61)).toBe(RiskLevel.HIGH);
      expect(scoreToLevel(80)).toBe(RiskLevel.HIGH);
      expect(scoreToLevel(81)).toBe(RiskLevel.CRITICAL);
      expect(scoreToLevel(100)).toBe(RiskLevel.CRITICAL);
    });

    it("evaluates correct risk colors based on levels", () => {
      expect(riskColor(RiskLevel.SAFE)).toBe("var(--color-safe)");
      expect(riskColor(RiskLevel.LOW)).toBe("var(--color-low)");
      expect(riskColor(RiskLevel.MODERATE)).toBe("var(--color-moderate)");
      expect(riskColor(RiskLevel.HIGH)).toBe("var(--color-high)");
      expect(riskColor(RiskLevel.CRITICAL)).toBe("var(--color-critical)");
    });

    it("evaluates risk labels", () => {
      expect(riskLabel(RiskLevel.SAFE)).toBe("Safe");
      expect(riskLabel(RiskLevel.CRITICAL)).toBe("Critical");
    });
  });

  describe("Auth Zod Schemas Validation", () => {
    it("validates valid payload", () => {
      const valid = {
        email: "operator@safevision.ai",
        password: "SafeVision@123",
        role: "SAFETY_OFFICER"
      };
      const res = loginSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it("invalidates incorrect emails", () => {
      const invalid = {
        email: "not-an-email",
        password: "SafeVision@123",
        role: "WORKER"
      };
      const res = loginSchema.safeParse(invalid);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.errors[0].message).toBe("Invalid email format");
      }
    });

    it("invalidates short passwords", () => {
      const invalid = {
        email: "admin@safevision.ai",
        password: "short",
        role: "ADMIN"
      };
      const res = loginSchema.safeParse(invalid);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.errors[0].message).toBe("Password must be at least 8 characters long");
      }
    });
  });
});
