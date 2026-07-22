import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../services/tokenService.js";
import { validatePermitTransition } from "../services/permitStateMachine.js";
import { riskEngineClient } from "../services/riskEngineClient.js";
import { PermitStatus } from "shared-types";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";

describe("Backend Unit Tests", () => {
  describe("Token Service", () => {
    const payload = { userId: "user-123", email: "test@safevision.ai", role: "WORKER" };

    it("generates and verifies tokens correctly", async () => {
      const accessToken = generateAccessToken(payload);
      const decodedAccess = jwt.verify(accessToken, env.JWT_ACCESS_SECRET) as any;
      expect(decodedAccess.userId).toBe(payload.userId);
      expect(decodedAccess.role).toBe(payload.role);

      const refreshToken = generateRefreshToken(payload);
      const decodedRefresh = await verifyRefreshToken(refreshToken);
      expect(decodedRefresh.userId).toBe(payload.userId);
    });

    it("throws on invalid refresh token verify", async () => {
      await expect(verifyRefreshToken("invalid-token-string")).rejects.toThrow();
    });
  });

  describe("Permit State Machine", () => {
    it("allows valid transitions", () => {
      expect(() => validatePermitTransition(PermitStatus.DRAFT, PermitStatus.PENDING)).not.toThrow();
      expect(() => validatePermitTransition(PermitStatus.PENDING, PermitStatus.APPROVED)).not.toThrow();
      expect(() => validatePermitTransition(PermitStatus.APPROVED, PermitStatus.CLOSED)).not.toThrow();
    });

    it("throws error with descriptive message on invalid transitions", () => {
      expect(() => validatePermitTransition(PermitStatus.DRAFT, PermitStatus.APPROVED)).toThrow(
        "Invalid permit state transition: Cannot transition from DRAFT to APPROVED."
      );
    });
  });

  describe("Risk Engine Client", () => {
    it("does not throw error on endpoint failures", async () => {
      // Endpoint is fake/offline, but call should be caught internally and not throw
      await expect(riskEngineClient.recomputeRisk("non-existent-zone-id")).resolves.not.toThrow();
    });
  });
});
