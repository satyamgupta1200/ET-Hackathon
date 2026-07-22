import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { AlertTriangle, AlertOctagon } from "lucide-react";

export function ThresholdConfigForm() {
  const [warning, setWarning] = useState<number>(50);
  const [critical, setCritical] = useState<number>(80);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/admin/thresholds").then((res) => {
      if (res.data?.success) {
        setWarning(res.data.data.warning);
        setCritical(res.data.data.critical);
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (warning >= critical) {
      toast.error("Warning threshold must be strictly less than Critical threshold!");
      return;
    }

    setLoading(true);
    try {
      const res = await api.patch("/admin/thresholds", { warning, critical });
      if (res.data?.success) {
        toast.success("Global threshold configurations updated successfully.");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || "Failed to update configurations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Warning Threshold */}
        <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 text-amber-450">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Warning Level Trigger</span>
          </div>
          <div>
            <label htmlFor="warning-val" className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Value (0-100%)</label>
            <input
              id="warning-val"
              type="number"
              min={1}
              max={99}
              value={warning}
              onChange={(e) => setWarning(parseInt(e.target.value) || 0)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-202 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Critical Threshold */}
        <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 text-rose-455">
            <AlertOctagon className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Critical Level Trigger</span>
          </div>
          <div>
            <label htmlFor="critical-val" className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Value (0-100%)</label>
            <input
              id="critical-val"
              type="number"
              min={2}
              max={100}
              value={critical}
              onChange={(e) => setCritical(parseInt(e.target.value) || 0)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-202 outline-none focus:border-rose-500"
            />
          </div>
        </div>
      </div>

      <Button type="submit" disabled={loading} className="w-full bg-indigo-650 hover:bg-indigo-755 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
        {loading ? "Updating Thresholds..." : "Save Configured Thresholds"}
      </Button>
    </form>
  );
}
export default ThresholdConfigForm;
