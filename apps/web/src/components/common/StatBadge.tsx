import { LucideIcon } from "lucide-react";
import { RiskLevel } from "shared-types";
import { riskColor, riskLabel } from "../../lib/risk.js";

interface StatBadgeProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  level: RiskLevel;
}

export function StatBadge({ icon: Icon, value, label, level }: StatBadgeProps) {
  const color = riskColor(level);

  return (
    <div className="flex items-center space-x-3 p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
      <div 
        className="p-3 rounded-lg text-white" 
        style={{ backgroundColor: color + "1a", color: color }} // Adds opacity to color
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <span className="text-2xl font-black text-white">{value}</span>
        <div className="flex items-center space-x-1.5 mt-0.5">
          <span className="text-slate-500 text-[10px] uppercase font-bold">{label}</span>
          <span 
            className="text-[9px] font-bold px-1.5 py-0.2 rounded-full" 
            style={{ backgroundColor: color + "26", color: color }}
          >
            {riskLabel(level)}
          </span>
        </div>
      </div>
    </div>
  );
}
