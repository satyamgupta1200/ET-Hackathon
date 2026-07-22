import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { Flame } from "lucide-react";

interface EmergencyBroadcastDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EmergencyBroadcastDialog({ isOpen, onClose }: EmergencyBroadcastDialogProps) {
  const [message, setMessage] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText !== "SEND EMERGENCY ALERT") {
      setErrorMsg("Confirmation text must match exactly.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      await api.post("/alerts/broadcast", { message });
      alert("🚨 Emergency Broadcast Dispatched to all active channels!");
      setMessage("");
      setConfirmText("");
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error?.message || "Failed to broadcast emergency message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 font-sans">
        <DialogHeader>
          <div className="flex items-center space-x-2.5">
            <Flame className="h-5 w-5 text-rose-500 animate-ping" />
            <DialogTitle className="text-rose-500 font-black">EMERGENCY BROADCAST CONSOLE</DialogTitle>
          </div>
          <DialogDescription className="text-slate-400 text-xs mt-1">
            Dispatch a high-priority plant-wide message. This fires critical SMS and overlay notifications to all staff.
          </DialogDescription>
        </DialogHeader>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-900/50 text-rose-400 text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleBroadcast} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Broadcast Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Evacuate Area 4 Immediately - Chemical spill detected..."
              className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Type <span className="text-rose-400 font-black">"SEND EMERGENCY ALERT"</span> to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="SEND EMERGENCY ALERT"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500 font-bold"
              required
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading || confirmText !== "SEND EMERGENCY ALERT"} 
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 shadow-lg shadow-rose-500/20"
          >
            {loading ? "Dispatching Broadcast..." : "🔥 FIRE ALARM BROADCAST"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export default EmergencyBroadcastDialog;
