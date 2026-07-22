import { RiskLevel } from "shared-types";
import { riskColor } from "../../lib/risk.js";

export function HeatmapLegend() {
  const levels = [RiskLevel.SAFE, RiskLevel.LOW, RiskLevel.MODERATE, RiskLevel.HIGH, RiskLevel.CRITICAL];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex items-center space-x-6">
      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Risk Index:</span>
      <div className="flex space-x-4">
        {levels.map((lvl) => {
          const color = riskColor(lvl);
          return (
            <div key={lvl} className="flex items-center space-x-2">
              <span className="w-3.5 h-3.5 rounded-full border border-slate-900" style={{ backgroundColor: color }}></span>
              <span className="text-xs text-slate-300 font-bold capitalize">{lvl.toLowerCase()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default HeatmapLegend;
