import { motion } from "framer-motion";
import { RiskLevel } from "shared-types";
import { riskColor, riskLabel } from "../../lib/risk.js";

interface RiskMeterProps {
  score: number;
  level: RiskLevel;
  trend: "RISING" | "STABLE" | "FALLING";
}

export function RiskMeter({ score, level, trend }: RiskMeterProps) {
  const color = riskColor(level);
  
  // Circle parameters for SVG gauge
  const radius = 80;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  // Arc represents 270 degrees (3/4 of a circle)
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const trendArrow = {
    RISING: "↑ RISING",
    STABLE: "→ STABLE",
    FALLING: "↓ FALLING"
  }[trend] || "→ STABLE";

  const trendColor = {
    RISING: "text-rose-400",
    STABLE: "text-slate-400",
    FALLING: "text-emerald-400"
  }[trend] || "text-slate-400";

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/40 border border-slate-800 rounded-2xl relative overflow-hidden">
      {/* Glow highlight */}
      <div 
        className="absolute top-1/2 left-1/2 w-48 h-48 rounded-full blur-3xl opacity-10 pointer-events-none -translate-x-1/2 -translate-y-1/2"
        style={{ backgroundColor: color }}
      ></div>

      <div className="relative w-48 h-48 z-10">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            fill="transparent"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
            className="opacity-20"
          />
          {/* Dynamic risk score circle */}
          <motion.circle
            cx="96"
            cy="96"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center overlay label metrics */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-black text-white">{score.toFixed(0)}</span>
          <span 
            className="text-[10px] font-bold px-2 py-0.5 rounded-full mt-1.5 uppercase tracking-wider"
            style={{ backgroundColor: color + "26", color: color }}
          >
            {riskLabel(level)}
          </span>
        </div>
      </div>

      <div className="mt-4 text-center z-10">
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Compound Risk Trend</p>
        <span className={`text-sm font-black mt-1 block ${trendColor}`}>{trendArrow}</span>
      </div>
    </div>
  );
}
export default RiskMeter;
