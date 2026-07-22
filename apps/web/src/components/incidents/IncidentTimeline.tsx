import { motion } from "framer-motion";
import { Clock, User } from "lucide-react";
import { listStagger, itemFade } from "../../lib/motionVariants.js";

interface TimelineEvent {
  event: string;
  actor?: {
    name: string;
  } | string;
  timestamp: string;
  note?: string;
}

interface IncidentTimelineProps {
  timeline: TimelineEvent[];
}

export function IncidentTimeline({ timeline }: IncidentTimelineProps) {
  if (!timeline || timeline.length === 0) {
    return <p className="text-xs text-slate-500 italic">No timeline events recorded.</p>;
  }

  return (
    <motion.div 
      variants={listStagger}
      initial="hidden"
      animate="visible"
      className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800"
    >
      {timeline.map((item, idx) => {
        const dateStr = new Date(item.timestamp).toLocaleString();
        const actorName = typeof item.actor === "object" ? item.actor?.name : item.actor || "System Action";

        return (
          <motion.div 
            key={idx} 
            variants={itemFade}
            className="flex items-start space-x-4 pl-8 relative"
          >
            {/* Circle Node */}
            <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-indigo-500 border border-slate-950" />

            <div className="flex-1 bg-slate-950 border border-slate-900 rounded-xl p-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                <span className="font-bold text-xs text-slate-200">{item.event}</span>
                
                <div className="flex items-center space-x-3 text-[10px] text-slate-500 font-semibold">
                  <div className="flex items-center space-x-1">
                    <User className="h-3 w-3" />
                    <span>{actorName}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{dateStr}</span>
                  </div>
                </div>
              </div>

              {item.note && (
                <p className="text-xs text-slate-400 mt-2 bg-slate-900/40 p-2 rounded border border-slate-850 italic">
                  {item.note}
                </p>
              )}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
export default IncidentTimeline;
