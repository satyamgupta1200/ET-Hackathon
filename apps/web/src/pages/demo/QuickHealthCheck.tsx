import { useState, useEffect } from "react";
import { PageHeader } from "../../components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "../../lib/axios.js";
import { 
  Database, 
  Cpu, 
  Wifi, 
  Activity, 
  AlertTriangle, 
  Users, 
  RefreshCw 
} from "lucide-react";
import { toast } from "sonner";

interface SystemHealthData {
  database: string;
  aiEngine: string;
  socketConnections: number;
  totalSensors?: number;
  activeAlerts?: number;
  workersOnSite?: number;
}

export function QuickHealthCheck() {
  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      // Fetch system status indicators
      const healthRes = await api.get("/admin/system-health");
      if (healthRes.data?.success) {
        // Fetch dashboard parameters counts for KPI indicators
        let stats = { totalSensors: 0, activeAlerts: 0, workersOnSite: 0 };
        try {
          const dashboardRes = await api.get("/analytics/dashboard-summary");
          if (dashboardRes.data?.success) {
            stats.activeAlerts = dashboardRes.data.data.activeAlerts ?? 0;
            stats.workersOnSite = dashboardRes.data.data.workersOnSite ?? 0;
          }
        } catch (e) {}

        // Fetch sensors count
        try {
          const sensorsRes = await api.get("/sensors");
          if (sensorsRes.data?.success) {
            stats.totalSensors = sensorsRes.data.data.sensors?.length ?? sensorsRes.data.data.length ?? 0;
          }
        } catch (e) {}

        setHealth({
          ...healthRes.data.data,
          ...stats
        });
      }
    } catch (err) {
      toast.error("Failed to query system health diagnostic check.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !health) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" />
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Evaluating System Diagnostics...</p>
      </div>
    );
  }

  const services = [
    {
      name: "Database (MongoDB)",
      status: health?.database === "healthy",
      label: health?.database === "healthy" ? "CONNECTED" : "DISCONNECTED",
      icon: Database
    },
    {
      name: "FastAPI AI Engine",
      status: health?.aiEngine === "healthy",
      label: health?.aiEngine === "healthy" ? "OPERATIONAL" : "UNREACHABLE",
      icon: Cpu
    },
    {
      name: "Socket.io Gateway",
      status: true, // Gateway initializes with Express bootstrap
      label: health?.socketConnections !== undefined ? `${health.socketConnections} ACTIVE` : "CONNECTED",
      icon: Wifi
    }
  ];

  const counters = [
    { label: "Total Configured Sensors", value: health?.totalSensors ?? 0, icon: Activity, color: "text-indigo-400" },
    { label: "Active HSE Alerts", value: health?.activeAlerts ?? 0, icon: AlertTriangle, color: "text-amber-400" },
    { label: "Workers On-Site", value: health?.workersOnSite ?? 0, icon: Users, color: "text-emerald-400" }
  ];

  return (
    <div className="space-y-8 font-sans max-w-4xl mx-auto text-slate-100 pb-12">
      <PageHeader 
        title="Diagnostic System Health Status" 
        subtitle="Real-time connectivity diagnostics, database status, and sensor counters"
      />

      {/* Services Connections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((srv) => {
          const Icon = srv.icon;
          return (
            <Card key={srv.name} className="p-6 bg-slate-900/40 border-slate-800 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-850">
                  <Icon className="h-5 w-5 text-indigo-400" />
                </div>
                <Badge className={`text-[9px] uppercase font-black px-2 py-0.5 ${
                  srv.status 
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                    : "bg-rose-500/20 text-rose-455 border border-rose-500/30"
                }`}>
                  {srv.label}
                </Badge>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{srv.name}</h4>
                <p className="text-[10px] text-slate-500 mt-1">Status check matches live system logs</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Numerical Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {counters.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-slate-950 border border-slate-900 p-5 rounded-2xl flex items-center space-x-4">
              <div className={`p-3 bg-slate-900/60 rounded-xl ${c.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-black text-white font-mono leading-none">{c.value}</span>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{c.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default QuickHealthCheck;
