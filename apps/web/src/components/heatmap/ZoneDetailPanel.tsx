import { X, ShieldAlert, Activity, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { riskColor, riskLabel } from "../../lib/risk.js";
import { RiskLevel } from "shared-types";

interface ZoneDetailPanelProps {
  zone: any;
  onClose: () => void;
}

export function ZoneDetailPanel({ zone, onClose }: ZoneDetailPanelProps) {
  if (!zone) return null;

  const score = zone.riskScore ?? 0;
  const level = zone.riskLevel || RiskLevel.SAFE;
  const color = riskColor(level);

  return (
    <div className="bg-slate-900 border-l border-slate-800 w-full lg:w-96 flex flex-col justify-between h-full shadow-2xl overflow-y-auto">
      <div>
        {/* Panel Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <div>
            <h3 className="text-lg font-black text-white">{zone.name}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">{zone.description || "Active industrial zone area."}</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded bg-slate-900 border border-slate-850 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Panel Content */}
        <div className="p-6 space-y-6">
          {/* Compound Risk metrics */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Compound Risk</span>
              <div className="text-3xl font-black text-white mt-1">{score.toFixed(1)}%</div>
            </div>
            <Badge 
              className="uppercase font-bold tracking-wider text-[10px]"
              style={{ backgroundColor: color + "26", color: color, borderColor: color }}
            >
              {riskLabel(level)}
            </Badge>
          </div>

          {/* Active Sensors */}
          <div className="space-y-3">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1.5">
              <Activity className="h-4 w-4 text-indigo-400" />
              <span>Sensors Telemetry</span>
            </h4>
            <div className="space-y-2">
              {zone.sensors && zone.sensors.length > 0 ? (
                zone.sensors.map((s: any) => (
                  <div key={s.sensorId} className="p-3 rounded-lg bg-slate-950/60 border border-slate-850 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-300">{s.name}</p>
                      <p className="text-[10px] text-slate-500">{s.type}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-white">{s.lastReading?.value ?? 0}</span>
                      <span className="text-slate-500 text-[10px] ml-1">{s.unit}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No telemetry sensors active in zone.</p>
              )}
            </div>
          </div>

          {/* Active Alerts */}
          <div className="space-y-3">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldAlert className="h-4 w-4 text-rose-500 animate-pulse" />
              <span>Active Zone Violations</span>
            </h4>
            <div className="space-y-2">
              {zone.alerts && zone.alerts.length > 0 ? (
                zone.alerts.map((a: any) => (
                  <div key={a._id} className="p-3 rounded-lg bg-rose-950/10 border border-rose-950 flex items-start space-x-2 text-xs">
                    <div className="flex-1">
                      <p className="font-bold text-rose-400">{a.type}</p>
                      <p className="text-[10px] text-rose-500 mt-1">{a.recommendedAction}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No active alerts logged for this zone.</p>
              )}
            </div>
          </div>

          {/* Permits */}
          <div className="space-y-3">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1.5">
              <FileText className="h-4 w-4 text-emerald-400" />
              <span>Active Safe Work Permits</span>
            </h4>
            <div className="space-y-2">
              {zone.permits && zone.permits.length > 0 ? (
                zone.permits.map((p: any) => (
                  <div key={p._id} className="p-3 rounded-lg bg-slate-950/60 border border-slate-850 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-300">{p.type}</p>
                      <p className="text-[10px] text-slate-500">Permit #{p.permitNumber}</p>
                    </div>
                    <Badge className="bg-emerald-950/40 text-emerald-400 border-emerald-900/50">
                      {p.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No permits currently active in zone.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ZoneDetailPanel;
