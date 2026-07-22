import { AlertTriangle, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AlertCardProps {
  alert: any;
  onClick: () => void;
}

export function AlertCard({ alert, onClick }: AlertCardProps) {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-xl border flex items-start space-x-3 bg-slate-900/40 hover:bg-slate-900 cursor-pointer transition ${alert.severity === "CRITICAL" ? "border-rose-950 hover:border-rose-500" : "border-slate-850 hover:border-slate-700"}`}
    >
      <AlertTriangle className={`h-5 w-5 mt-0.5 ${alert.severity === "CRITICAL" ? "text-rose-400 animate-pulse" : "text-amber-400"}`} />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <span className="font-bold text-sm text-slate-200 truncate">{alert.type}</span>
          <Badge variant={alert.severity === "CRITICAL" ? "destructive" : "outline"} className="text-[9px] font-bold uppercase tracking-wider h-5 flex-shrink-0">
            {alert.severity}
          </Badge>
        </div>
        <p className="text-xs text-slate-400 truncate mt-1">{alert.recommendedAction}</p>
        
        <div className="flex items-center space-x-3 mt-3 text-[10px] text-slate-500 font-medium">
          <span className="flex items-center">
            <MapPin className="h-3.5 w-3.5 mr-1 text-slate-500" /> {alert.zoneId?.name || "Boiler Room"}
          </span>
          <span>•</span>
          <span>{new Date(alert.createdAt).toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
}
export default AlertCard;
