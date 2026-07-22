import { Namespace, Socket } from "socket.io";

export function registerAlertHandlers(nsp: Namespace) {
  nsp.on("connection", (socket: Socket) => {
    console.log(`🔔 Alert Socket connected: ${socket.id} (User: ${socket.data.email})`);

    // Clients join self user notification room on connect
    socket.join(`user:${socket.data.userId}`);

    socket.on("join:zone-alerts", (zoneId: string) => {
      socket.join(`zone-alerts:${zoneId}`);
      console.log(`🔔 Socket ${socket.id} joined alerts for zone:${zoneId}`);
    });

    socket.on("disconnect", () => {
      console.log(`🔔 Alert Socket disconnected: ${socket.id}`);
    });
  });
}
