import { useState, useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { getSocket, joinZoneRoom, leaveZoneRoom } from "../lib/socket.js";

export function useSensorSocket(zoneId?: string) {
  const [readings, setReadings] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    const socket = getSocket(token, "/sensors");

    if (zoneId) {
      joinZoneRoom(zoneId);
    }

    const handleSensorUpdate = (data: any) => {
      // data: { sensorId, value, timestamp, status, type }
      setReadings((prev) => {
        const next = new Map(prev);
        next.set(data.sensorId, data);
        return next;
      });
    };

    socket.on("sensor:update", handleSensorUpdate);

    return () => {
      if (zoneId) {
        leaveZoneRoom(zoneId);
      }
      socket.off("sensor:update", handleSensorUpdate);
    };
  }, [zoneId]);

  return readings;
}
