import { useState, useEffect } from "react";
import { api } from "../../lib/axios.js";
import { Database, Cpu, Wifi, Video } from "lucide-react";

export function SystemHealthPanel() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadHealth = async () => {
    try {
      const res = await api.get("/admin/system-health");
      if (res.data?.success) {
        setHealth(res.data.data);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
    const interval = setInterval(loadHealth, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  if (loading && !health) {
    return <p className="text-xs text-slate-500 italic">Querying system diagnostics panel health status...</p>;
  }

  const isDbOk = health?.database === "healthy";
  const isAiOk = health?.aiEngine === "healthy";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* DB Connection card */}
      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center space-x-4">
        <div className={`p-2.5 rounded-lg border ${
          isDbOk ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/30" : "bg-rose-955/20 text-rose-450 border-rose-900/30"
        }`}>
          <Database className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Database Status</p>
          <p className="text-xs font-bold text-white mt-0.5">{isDbOk ? "CONNECTED" : "OFFLINE"}</p>
        </div>
      </div>

      {/* AI Engine Status */}
      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center space-x-4">
        <div className={`p-2.5 rounded-lg border ${
          isAiOk ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/30" : "bg-rose-955/20 text-rose-450 border-rose-900/30"
        }`}>
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Scoring AI Engine</p>
          <p className="text-xs font-bold text-white mt-0.5">{isAiOk ? "REACHABLE" : "UNRESPONSIVE"}</p>
        </div>
      </div>

      {/* Socket Load Count */}
      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center space-x-4">
        <div className="p-2.5 bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 rounded-lg">
          <Wifi className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Socket Connections</p>
          <p className="text-xs font-bold text-white mt-0.5">{health?.socketConnections || 0} active</p>
        </div>
      </div>

      {/* Camera Feeds */}
      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center space-x-4">
        <div className="p-2.5 bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 rounded-lg">
          <Video className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">CV Feeds (Cams)</p>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-white">4 Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}
export default SystemHealthPanel;
