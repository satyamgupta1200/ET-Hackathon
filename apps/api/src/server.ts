import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import http from "http";
import mongoose from "mongoose";
import { initIO } from "./sockets/index.js";
import { startEscalationJob } from "./jobs/escalationJob.js";

import { sensorSimulator } from "./simulator/sensorSimulator.js";

const server = http.createServer(app);

// Initialize Sockets
initIO(server);

// Start Background Cron Jobs
startEscalationJob();

async function startServer() {
  await connectDB();
  
  // Start sensor telemetry simulator
  try {
    await sensorSimulator.start();
    console.log("⏱️ Standing simulator initialized.");
  } catch (err) {
    console.error("⚠️ Failed to initialize sensor simulator:", err);
  }

  server.listen(env.PORT, () => {
    console.log(`🚀 API Server listening on port ${env.PORT}`);
  });
}

// Graceful Shutdown Logic
const shutdown = async (signal: string) => {
  console.log(`⏳ Received ${signal}. Starting graceful shutdown...`);
  
  server.close(async () => {
    console.log("🔒 HTTP server closed.");
    try {
      await mongoose.connection.close();
      console.log("🔒 MongoDB connection closed.");
      process.exit(0);
    } catch (err: any) {
      console.error("❌ Error during MongoDB connection close:", err.message);
      process.exit(1);
    }
  });

  // Force close after 10s timeout
  setTimeout(() => {
    console.error("⚠️ Graceful shutdown timed out. Forcing exit...");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});
