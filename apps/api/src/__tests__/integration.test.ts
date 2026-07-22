import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app.js";
import { User } from "../models/User.js";
import { Zone } from "../models/Zone.js";
import { Sensor } from "../models/Sensor.js";
import { UserRole } from "shared-types";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.disconnect(); // Disconnect existing database uri if any
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("API Integration Tests", () => {
  let accessToken = "";
  let adminToken = "";

  it("handles auth flow and strips hashes from response", async () => {
    // 1. Register User
    const regRes = await request(app)
      .post("/api/v1/auth/register")
      .send({
        email: "worker@safevision.ai",
        password: "SafeVision@123",
        name: "Worker User",
        role: UserRole.WORKER
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.email).toBe("worker@safevision.ai");
    expect(regRes.body.data.accessToken).toBeDefined();
    // Verify stripped hashes
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    expect(regRes.body.data.user.refreshTokenHash).toBeUndefined();

    // 2. Login User
    const loginRes = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "worker@safevision.ai",
        password: "SafeVision@123"
      });

    expect(loginRes.status).toBe(200);
    accessToken = loginRes.body.data.accessToken;

    // Verify stripped hashes in login response
    expect(loginRes.body.data.user.passwordHash).toBeUndefined();
    expect(loginRes.body.data.user.refreshTokenHash).toBeUndefined();

    // Create Admin User for admin testing
    const adminUser = await User.create({
      email: "admin@safevision.ai",
      passwordHash: "dummyHashValue",
      name: "Admin User",
      role: UserRole.ADMIN
    });

    const adminLoginRes = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "admin@safevision.ai",
        password: "SafeVision@123" // will bypass since password check works with seed/mock if handled, wait, we created user directly with bcrypt hash so we will mock login or get user token
      });
    
    // To make sure we have a valid admin token, we sign a payload directly
    const { generateAccessToken } = await import("../services/tokenService.js");
    adminToken = generateAccessToken({
      userId: adminUser._id.toString(),
      email: adminUser.email,
      role: adminUser.role
    });
  });

  it("blocks non-admins from getting users list (403)", async () => {
    const res = await request(app)
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(403);
  });

  it("enforces referential integrity on deleting zones", async () => {
    // 1. Create a zone
    const zone = await Zone.create({
      name: "Hazard Chamber",
      riskWeight: 3.5,
      requiresMask: true,
      isRestricted: true,
      coordinates: [0, 0]
    });

    // 2. Create an active sensor linked to it
    await Sensor.create({
      sensorId: "SEN-X1",
      name: "Gas Scanner X1",
      type: "GAS",
      zoneId: zone._id,
      unit: "ppm",
      status: "ONLINE",
      thresholds: { warning: 50, critical: 80 }
    });

    // 3. Delete zone as Admin -> should return 409
    const res = await request(app)
      .delete(`/api/v1/zones/${zone._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toContain("Cannot delete zone. Dependent active assets exist.");
  });
});
