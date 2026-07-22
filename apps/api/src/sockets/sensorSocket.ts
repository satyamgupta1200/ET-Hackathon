import { Namespace, Socket } from "socket.io";

export function registerSensorHandlers(nsp: Namespace) {
  nsp.on("connection", (socket: Socket) => {
    console.log(`📡 Sensor Socket connected: ${socket.id} (User: ${socket.data.email})`);

    socket.on("join:zone", (zoneId: string) => {
      socket.join(`zone:${zoneId}`);
      console.log(`📡 Socket ${socket.id} joined sensor zone:${zoneId}`);
    });

    socket.on("leave:zone", (zoneId: string) => {
      socket.leave(`zone:${zoneId}`);
      console.log(`📡 Socket ${socket.id} left sensor zone:${zoneId}`);
    });

    socket.on("disconnect", () => {
      console.log(`📡 Sensor Socket disconnected: ${socket.id}`);
    });
  });
}
