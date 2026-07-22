import { Activity, Flame, ShieldAlert, Thermometer, Wind } from "lucide-react";
import { riskColor } from "../../lib/risk.js";
import { RiskLevel } from "shared-types";

interface SensorCardProps {
  sensor: any;
  onClick: () => void;
}

export function SensorCard({ sensor, onClick }: SensorCardProps) {
  const type = sensor.type.toUpperCase();
  const value = sensor.lastReading?.value ?? 0;
  const status = sensor.lastReading?.status || "SAFE";

  const getIcon = () => {
    switch (type) {
      case "GAS":
        return Flame;
      case "TEMPERATURE":
        return Thermometer;
      case "HUMIDITY":
        return Wind;
      case "SMOKE":
        return ShieldAlert;
      default:
        return Activity;
    }
  };

  const Icon = getIcon();
  // Map warning/critical to RiskLevels
  const riskLevel = status === "CRITICAL" ? RiskLevel.CRITICAL : status === "WARNING" ? RiskLevel.HIGH : RiskLevel.SAFE;
  const color = riskColor(riskLevel);

  // Generate a mock points string for our premium sparkline SVG
  const mockPoints = [20, 25, 23, 27, 30, 28, 35, 40, 38, 42, 45, 41, 48, 50, 47, 52, 55, 53, 58, value];
  const min = Math.min(...mockPoints);
  const max = Math.max(...mockPoints) || 1;
  const sparklinePoints = mockPoints
    .map((val, idx) => {
      const x = (idx / (mockPoints.length - 1)) * 120;
      const y = 35 - ((val - min) / (max - min)) * 25; // Scale height to 35px
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div 
      onClick={onClick}
      style={{ borderColor: color }}
      className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-indigo-500 transition-all duration-300 cursor-pointer shadow-lg relative overflow-hidden group flex flex-col justify-between h-40"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-850 text-slate-400 group-hover:text-indigo-400 transition-colors">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{type}</p>
            <h4 className="text-sm font-bold text-slate-200 mt-0.5">{sensor.name}</h4>
          </div>
        </div>

        <span 
          className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider"
          style={{ backgroundColor: color + "26", color: color }}
        >
          {status}
        </span>
      </div>

      {/* Premium SVG Sparkline */}
      <div className="h-10 mt-3 relative opacity-50 group-hover:opacity-80 transition-opacity">
        <svg className="w-full h-full overflow-visible" stroke={color} strokeWidth="1.5" fill="none">
          <polyline strokeLinejoin="round" strokeLinecap="round" points={sparklinePoints} />
        </svg>
      </div>

      <div className="flex justify-between items-baseline mt-4 border-t border-slate-900 pt-3">
        <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Current reading</span>
        <div className="text-right">
          <span className="text-2xl font-black text-white">{value}</span>
          <span className="text-slate-500 text-xs ml-1 font-bold">{sensor.unit}</span>
        </div>
      </div>
    </div>
  );
}
export default SensorCard;
