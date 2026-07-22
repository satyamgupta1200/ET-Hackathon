import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";

// Routes Import
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";
import zoneRoutes from "./routes/zoneRoutes.js";
import sensorRoutes from "./routes/sensorRoutes.js";
import machineRoutes from "./routes/machineRoutes.js";
import permitRoutes from "./routes/permitRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import riskRoutes from "./routes/riskRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import scadaRoutes from "./routes/scadaRoutes.js";
import cvRoutes from "./routes/cvRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app: Express = express();

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.FRONTEND_URL
    ].filter(Boolean);
    if (!origin || allowed.includes(origin) || allowed.some(a => origin.startsWith(a!))) {
      return callback(null, true);
    }
    callback(null, origin); // fallback allow for other origins or tests
  },
  credentials: true
}));
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// Static uploads serving
app.use("/uploads", express.static("./uploads"));

// Mount Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/workers", workerRoutes);
app.use("/api/v1/zones", zoneRoutes);
app.use("/api/v1/sensors", sensorRoutes);
app.use("/api/v1/machines", machineRoutes);
app.use("/api/v1/permits", permitRoutes);
app.use("/api/v1/alerts", alertRoutes);
app.use("/api/v1/incidents", incidentRoutes);
app.use("/api/v1/risk", riskRoutes);
app.use("/api/v1/analytics", analyticsRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/scada", scadaRoutes);
app.use("/api/v1/cv", cvRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/admin", adminRoutes);

// Logger to list all registered API routes on server bootstrap
const routes: string[] = [];
app._router.stack.forEach((middleware: any) => {
  if (middleware.route) {
    routes.push(middleware.route.path);
  } else if (middleware.name === "router") {
    middleware.handle.stack.forEach((handler: any) => {
      if (handler.route) {
        routes.push(handler.route.path);
      }
    });
  }
});
console.log("🛣️  Registered Express endpoints at startup:\n", routes.join("\n"));

// Swagger Documentation API Interface
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health Check Endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: "ok"
    }
  });
});

// Centralized error handler middleware
app.use(errorHandler);

export default app;
