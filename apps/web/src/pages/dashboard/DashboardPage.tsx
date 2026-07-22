import { useState, useEffect } from "react";
import { Shield, AlertTriangle, Users, FileText, Flame, Activity } from "lucide-react";
import { useDashboardSummary } from "../../hooks/useDashboardSummary.js";
import { useSensorSocket } from "../../hooks/useSensorSocket.js";
import { useAlertSocket } from "../../hooks/useAlertSocket.js";
import { PageHeader } from "../../components/common/PageHeader.js";
import { SectionCard } from "../../components/common/SectionCard.js";
import { KpiCard } from "../../components/dashboard/KpiCard.js";
import { RiskMeter } from "../../components/dashboard/RiskMeter.js";
import { EmptyState } from "../../components/common/EmptyState.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { scoreToLevel } from "../../lib/risk.js";
import { api } from "../../lib/axios.js";

export function DashboardPage() {
  const { summary } = useDashboardSummary();
  const rawSensors = useSensorSocket();
  const alerts = useAlertSocket();
  
  const [trend, setTrend] = useState<"RISING" | "STABLE" | "FALLING">("STABLE");

  // Fetch trend on load
  useEffect(() => {
    const fetchTrend = async () => {
      try {
        const currentRiskRes = await api.get("/risk/current");
        if (currentRiskRes.data?.success) {
          const zones = currentRiskRes.data.data.zones || [];
          if (zones.length > 0) {
            const highestRiskZone = zones.reduce((prev: any, current: any) => {
              return (prev.riskScore > current.riskScore) ? prev : current;
            });
            const trendRes = await api.get(`/risk/zones/${highestRiskZone.zoneId}/trend`);
            if (trendRes.data?.success) {
              setTrend(trendRes.data.data.trend);
            }
          }
        }
      } catch (e) {}
    };

    fetchTrend();
  }, [summary.overallRiskScore]);

  const triggerTelemetryIncident = async () => {
    try {
      await api.post("/admin/simulator/trigger-scenario", { scenario: "gas_leak" });
      alert("Simulated Gas Leak Scenario Injected!");
    } catch (e) {
      alert("Failed to inject scenario.");
    }
  };

  // Convert sensor map to array and take 6 items
  const sensorArray = Array.from(rawSensors.values())
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Command Dashboard" 
        subtitle="Real-time sensory telemetry and automated safety controls"
        actionSlot={
          <Button onClick={triggerTelemetryIncident} variant="destructive" className="shadow-lg shadow-rose-500/20">
            <Flame className="h-4 w-4 mr-2" /> Inject Gas Leak Hazard
          </Button>
        }
      />

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard title="Overall Risk Score" value={`${summary.overallRiskScore.toFixed(1)}%`} subtitle="Plant-wide compound average" icon={Shield} iconColorClass="text-indigo-400" />
        <KpiCard title="Active Violations" value={summary.activeAlerts} subtitle="Awaiting administrative actions" icon={AlertTriangle} iconColorClass="text-amber-500" />
        <KpiCard title="Personnel On-site" value={summary.workersOnSite} subtitle="Attributed positioning tracking" icon={Users} iconColorClass="text-cyan-400" />
        <KpiCard title="Open Permits" value={summary.openPermits} subtitle="Authorized hot & confined spaces" icon={FileText} iconColorClass="text-emerald-400" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Risk meter Circular SVG */}
        <div>
          <SectionCard title="Hazard Risk Level">
            <RiskMeter score={summary.overallRiskScore} level={scoreToLevel(summary.overallRiskScore)} trend={trend} />
          </SectionCard>
        </div>

        {/* Live Sensors Grid */}
        <div className="lg:col-span-2">
          <SectionCard 
            title="Live Sensor Readings" 
            description="6 most recently updated telemetry nodes."
            headerSlot={<span className="text-[10px] bg-indigo-950 text-indigo-400 font-bold border border-indigo-900 rounded px-2 py-0.5">SOCKET ACTIVE</span>}
          >
            {sensorArray.length === 0 ? (
              <EmptyState icon={Activity} message="Awaiting incoming sensor telemetry packet broadcasts..." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sensorArray.map((s) => (
                  <div key={s.sensorId} className="p-4 rounded-xl bg-slate-950 border border-slate-900 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{s.type}</p>
                      <p className="text-sm font-semibold text-slate-200 mt-1">{s.sensorId}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-white">{s.value}</span>
                      <span className="text-slate-500 text-xs ml-1">{s.unit || ""}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Recent Alerts Feed */}
      <SectionCard title="Recent Compliance Infractions">
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <EmptyState icon={AlertTriangle} message="No recent compliance violations or alerts found." />
          ) : (
            alerts.slice(0, 5).map((a) => (
              <div 
                key={a._id} 
                className={`p-4 rounded-xl border flex items-start space-x-3 bg-slate-900/60 ${a.severity === "CRITICAL" ? "border-rose-900/50" : "border-slate-800"}`}
              >
                <AlertTriangle className={`h-5 w-5 mt-0.5 ${a.severity === "CRITICAL" ? "text-rose-400" : "text-amber-500"}`} />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-sm text-slate-200">{a.type}</span>
                    <Badge variant={a.severity === "CRITICAL" ? "destructive" : "outline"} className="text-[10px] uppercase font-bold">
                      {a.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{a.recommendedAction}</p>
                  <span className="text-[10px] text-slate-600 block mt-2">{new Date(a.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
export default DashboardPage;
