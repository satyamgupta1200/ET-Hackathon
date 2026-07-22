import { useState, useEffect } from "react";
import { api } from "../lib/axios.js";

export function useDashboardSummary() {
  const [summary, setSummary] = useState({
    activeAlerts: 0,
    workersOnSite: 0,
    openPermits: 0,
    overallRiskScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchSummary = async () => {
      try {
        const res = await api.get("/analytics/dashboard-summary");
        if (active && res.data?.success) {
          setSummary(res.data.data);
        }
      } catch (e) {
        console.error("Failed to load dashboard summary stats:", e);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSummary();
    const interval = setInterval(fetchSummary, 30000); // Poll every 30s

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { summary, loading };
}
