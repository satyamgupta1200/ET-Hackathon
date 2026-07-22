import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { socketAuth } from "./socketAuth.js";
import { registerSensorHandlers } from "./sensorSocket.js";
import { registerAlertHandlers } from "./alertSocket.js";

let io: Server | null = null;

export function initIO(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Global socket auth middleware
  io.use(socketAuth);

  // Setup Namespaces
  const sensorNamespace = io.of("/sensors");
  sensorNamespace.use(socketAuth);
  registerSensorHandlers(sensorNamespace);

  const alertNamespace = io.of("/alerts");
  alertNamespace.use(socketAuth);
  registerAlertHandlers(alertNamespace);

  console.log("🔌 Socket.io server initialized with namespaces /sensors and /alerts");
  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.io has not been initialized!");
  }
  return io;
}
