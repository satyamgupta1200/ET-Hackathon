import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { listStagger, itemFade } from "../../lib/motionVariants.js";

interface TimelineLog {
  status: "COMPLIANT" | "NON_COMPLIANT" | "WARNING";
  timestamp: string;
  note: string;
}

interface PpeComplianceTimelineProps {
  logs?: TimelineLog[];
}

export function PpeComplianceTimeline({ logs }: PpeComplianceTimelineProps) {
  // If no logs, fallback to simple mocks for visual richness
  const items = logs || [
    { status: "COMPLIANT", timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), note: "Helmet, Vest, Protective Eyewear check completed successfully." },
    { status: "WARNING", timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), note: "Protective Eyewear missing during chemical vat inspection." },
    { status: "COMPLIANT", timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(), note: "Zone check complete: fully compliant." }
  ];

  return (
    <motion.div 
      variants={listStagger}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {items.map((log: any, idx: number) => {
        const norm = log.status.toUpperCase();
        
        let colorClass = "border-slate-800 text-slate-400 bg-slate-900/30";
        let Icon = CheckCircle2;

        if (norm === "COMPLIANT" || norm === "SAFE") {
          colorClass = "border-emerald-900/50 text-emerald-400 bg-emerald-950/10";
          Icon = CheckCircle2;
        } else if (norm === "WARNING") {
          colorClass = "border-amber-900/50 text-amber-400 bg-amber-950/10";
          Icon = AlertTriangle;
        } else if (norm === "NON_COMPLIANT" || norm === "CRITICAL" || norm === "VIOLATION") {
          colorClass = "border-rose-900/50 text-rose-400 bg-rose-950/10";
          Icon = ShieldAlert;
        }

        return (
          <motion.div 
            key={idx} 
            variants={itemFade}
            className={`p-4 rounded-xl border flex items-start space-x-3.5 ${colorClass}`}
          >
            <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold uppercase tracking-wider">{norm}</span>
                <span className="text-[10px] text-slate-500 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-xs text-slate-305 mt-1 leading-relaxed font-semibold">{log.note}</p>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
export default PpeComplianceTimeline;
