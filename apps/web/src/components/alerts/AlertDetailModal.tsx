import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Mail, MessageSquare } from "lucide-react";

interface AlertDetailModalProps {
  alert: any | null;
  onClose: () => void;
}

export function AlertDetailModal({ alert, onClose }: AlertDetailModalProps) {
  if (!alert) return null;

  return (
    <Dialog open={!!alert} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-lg overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <div className="flex justify-between items-center pr-6">
            <DialogTitle className="text-lg font-black text-white">{alert.type}</DialogTitle>
            <Badge variant={alert.severity === "CRITICAL" ? "destructive" : "outline"} className="uppercase font-bold text-[10px]">
              {alert.severity}
            </Badge>
          </div>
          <DialogDescription className="text-slate-400 text-xs mt-1">
            Logged on {new Date(alert.createdAt).toLocaleString()} in zone: {alert.zoneId?.name || "Boiler Room"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Predictive alert metadata badge */}
          <div className="p-3 rounded-lg bg-indigo-950/20 border border-indigo-900/50 flex items-center space-x-2">
            <ShieldAlert className="h-4 w-4 text-indigo-400" />
            <span className="text-xs text-indigo-300 font-semibold">
              Projected critical boundary escalation in ~{alert.predictiveLeadTimeMinutes || 8} minutes.
            </span>
          </div>

          {/* Action recommended */}
          <div className="space-y-1">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider">Mitigation Plan</h4>
            <p className="text-sm text-slate-200 leading-relaxed font-semibold">{alert.recommendedAction}</p>
          </div>

          {/* Context Details */}
          <div className="grid grid-cols-2 gap-4 border-y border-slate-800 py-4 text-xs">
            <div>
              <span className="text-slate-500 block font-bold uppercase">Trigger TriggeredBy</span>
              <span className="text-slate-200 mt-1 block">{alert.triggeredBy || "Sensory Threshold violation"}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-bold uppercase">Acknowledge Status</span>
              <span className="text-slate-200 mt-1 block font-semibold">{alert.status}</span>
            </div>
          </div>

          {/* Violation screenshot if present */}
          {alert.evidenceImageUrl && (
            <div className="space-y-2">
              <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider">Evidence Image</h4>
              <div className="rounded-lg border border-slate-800 overflow-hidden bg-black max-h-48 flex items-center justify-center">
                <img 
                  src={alert.evidenceImageUrl} 
                  alt="Evidence Violation Screenshot" 
                  className="max-h-48 object-contain"
                />
              </div>
            </div>
          )}

          {/* Notification delivery details log channels */}
          <div className="space-y-2.5">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider">Notification Delivery Dispatch Logs</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-center space-x-3">
                <Mail className="h-4 w-4 text-slate-400" />
                <div className="text-xs">
                  <p className="font-bold text-slate-300">Email System</p>
                  <p className="text-[10px] text-slate-500">DISPATCHED</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-center space-x-3">
                <MessageSquare className="h-4 w-4 text-slate-400" />
                <div className="text-xs">
                  <p className="font-bold text-slate-300">SMS / Socket</p>
                  <p className="text-[10px] text-emerald-400">DELIVERED</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default AlertDetailModal;
