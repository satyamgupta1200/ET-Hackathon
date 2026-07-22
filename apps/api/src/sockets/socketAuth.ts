import { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

interface AccessPayload {
  userId: string;
  email: string;
  role: string;
}

export function socketAuth(socket: Socket, next: (err?: Error) => void) {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(" ")[1];

  if (!token) {
    // Graceful disconnect rule: disconnect within 1s if unauthenticated
    setTimeout(() => {
      if (socket.connected) {
        console.log(`🔌 Disconnecting unauthenticated socket: ${socket.id}`);
        socket.disconnect(true);
      }
    }, 1000);
    return next(new Error("Authentication error: No token provided"));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload;
    socket.data = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (err) {
    setTimeout(() => {
      if (socket.connected) {
        socket.disconnect(true);
      }
    }, 1000);
    next(new Error("Authentication error: Invalid token"));
  }
}
