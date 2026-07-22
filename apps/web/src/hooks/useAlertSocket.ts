import { useState, useEffect } from "react";
import { api } from "../lib/axios.js";
import { getSocket } from "../lib/socket.js";
import { useAuthStore } from "../store/authStore";

export function useAlertSocket() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    // Fetch initial unresolved alerts
    api.get("/alerts?limit=20").then((res) => {
      if (active && res.data?.success) {
        setAlerts(res.data.data.alerts);
      }
    }).catch(() => {});

    const socket = getSocket(token, "/alerts");

    const handleNewAlert = (alert: any) => {
      if (active) {
        setAlerts((prev) => [alert, ...prev]);
      }
    };

    socket.on("alert:new", handleNewAlert);

    return () => {
      active = false;
      socket.off("alert:new", handleNewAlert);
    };
  }, []);

  return alerts;
}
