import { useState, useEffect } from "react";
import { PageHeader } from "../../components/common/PageHeader.js";
import { useAlertSocket } from "../../hooks/useAlertSocket.js";
import { AlertCard } from "../../components/alerts/AlertCard.js";
import { AlertDetailModal } from "../../components/alerts/AlertDetailModal.js";
import { EmergencyBroadcastDialog } from "../../components/alerts/EmergencyBroadcastDialog.js";
import { api } from "../../lib/axios.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoleGuard } from "../../components/routing/RoleGuard.js";
import { UserRole } from "shared-types";
import { ShieldAlert, AlertTriangle } from "lucide-react";

export function AlertsPage() {
  const liveAlerts = useAlertSocket();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    // Keep local state synced with socket alerts
    if (liveAlerts.length > 0) {
      setAlerts(liveAlerts);
    }
  }, [liveAlerts]);

  // Fallback fetch if socket has not updated state
  useEffect(() => {
    api.get("/alerts?limit=30").then((res) => {
      if (res.data?.success) {
        setAlerts(res.data.data.alerts);
      }
    }).catch(() => {});
  }, []);

  const filteredAlerts = alerts.filter((a) => {
    const matchesSeverity = severityFilter === "ALL" || a.severity === severityFilter;
    const matchesStatus = statusFilter === "ALL" || a.status === statusFilter;
    return matchesSeverity && matchesStatus;
  });

  const severities = ["ALL", "LOW", "MEDIUM", "HIGH", "CRITICAL"];
  const statuses = ["ALL", "NEW", "ACKNOWLEDGED", "RESOLVED"];

  const handleAcknowledge = async (alertId: string) => {
    try {
      await api.patch(`/alerts/${alertId}/acknowledge`);
      // Update local state
      setAlerts((prev) => 
        prev.map((a) => a._id === alertId ? { ...a, status: "ACKNOWLEDGED" } : a)
      );
      if (selectedAlert?._id === alertId) {
        setSelectedAlert((prev: any) => ({ ...prev, status: "ACKNOWLEDGED" }));
      }
    } catch (e) {
      alert("Failed to acknowledge alert.");
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <PageHeader 
        title="Surveillance Alerts Console" 
        subtitle="Review real-time machine telemetry, spatial violations, and emergency warnings"
        actionSlot={
          <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SAFETY_OFFICER]}>
            <Button onClick={() => setIsBroadcastOpen(true)} className="bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-lg shadow-rose-500/20">
              <ShieldAlert className="h-4 w-4 mr-2" /> Broadcast Emergency Alert
            </Button>
          </RoleGuard>
        }
      />

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Severity:</span>
          <div className="flex flex-wrap gap-1">
            {severities.map((s) => (
              <button
                key={s}
                onClick={() => setSeverityFilter(s)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${severityFilter === s ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 hover:text-white"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Status:</span>
          <div className="flex space-x-1.5">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${statusFilter === st ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 hover:text-white"}`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table view for Desktop, Card list for Mobile */}
      <div className="hidden md:block bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-950/40">
              <th className="p-4">Alert Type</th>
              <th className="p-4">Zone</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Acknowledge Status</th>
              <th className="p-4">Trigger Time</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-slate-500 text-sm">
                  No alerts match active filters.
                </td>
              </tr>
            ) : (
              filteredAlerts.map((a) => (
                <tr 
                  key={a._id} 
                  onClick={() => setSelectedAlert(a)}
                  className="hover:bg-slate-900/50 cursor-pointer text-xs text-slate-300 transition"
                >
                  <td className="p-4 font-bold text-white flex items-center space-x-2.5">
                    <AlertTriangle className={`h-4 w-4 ${a.severity === "CRITICAL" ? "text-rose-400" : "text-amber-400"}`} />
                    <span>{a.type}</span>
                  </td>
                  <td className="p-4">{a.zoneId?.name || "Boiler Room"}</td>
                  <td className="p-4">
                    <Badge variant={a.severity === "CRITICAL" ? "destructive" : "outline"} className="text-[10px] uppercase font-bold">
                      {a.severity}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge className={a.status === "NEW" ? "bg-indigo-950 text-indigo-400 border-indigo-900" : "bg-slate-800 text-slate-400"}>
                      {a.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-slate-500">{new Date(a.createdAt).toLocaleTimeString()}</td>
                  <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                    {a.status === "NEW" && (
                      <Button 
                        size="sm" 
                        onClick={() => handleAcknowledge(a._id)}
                      >
                        Acknowledge
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards list on mobile */}
      <div className="block md:hidden space-y-4">
        {filteredAlerts.map((a) => (
          <AlertCard key={a._id} alert={a} onClick={() => setSelectedAlert(a)} />
        ))}
      </div>

      {/* Detail Modal */}
      <AlertDetailModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />

      {/* Emergency Broadcast dialog */}
      <EmergencyBroadcastDialog isOpen={isBroadcastOpen} onClose={() => setIsBroadcastOpen(false)} />
    </div>
  );
}
export default AlertsPage;
