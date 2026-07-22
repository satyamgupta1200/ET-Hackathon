import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

type Channel = "email" | "sms" | "dashboard";
type Severity = "low" | "medium" | "high" | "critical";

interface Prefs {
  [severity: string]: {
    email: boolean;
    sms: boolean;
    dashboard: boolean;
  };
}

const SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];
const CHANNELS: { key: Channel; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "sms", label: "SMS" },
  { key: "dashboard", label: "Dashboard" },
];

const SEVERITY_COLORS: Record<Severity, string> = {
  low: "text-emerald-400",
  medium: "text-amber-400",
  high: "text-orange-400",
  critical: "text-rose-400",
};

export function NotificationPreferencesForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [prefs, setPrefs] = useState<Prefs>({
    low: { email: true, sms: false, dashboard: true },
    medium: { email: true, sms: false, dashboard: true },
    high: { email: true, sms: true, dashboard: true },
    critical: { email: true, sms: true, dashboard: true },
  });

  useEffect(() => {
    // Load current preferences from backend
    api
      .get("/users/me")
      .then((res) => {
        if (res.data?.success && res.data.data.notificationPreferences) {
          setPrefs(res.data.data.notificationPreferences);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggle = (severity: Severity, channel: Channel) => {
    setPrefs((prev) => ({
      ...prev,
      [severity]: {
        ...prev[severity],
        [channel]: !prev[severity][channel],
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const res = await api.patch("/users/me/notification-preferences", {
        preferences: prefs,
      });
      if (res.data?.success) {
        toast.success("Saved");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (err: any) {
      toast.error("Failed to update notification configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 4×3 severity × channel grid using Switch components */}
      <div className="overflow-x-auto border border-slate-900 rounded-xl bg-slate-950/40">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider bg-slate-950">
              <th scope="col" className="p-4">
                Severity Level
              </th>
              {CHANNELS.map((ch) => (
                <th key={ch.key} scope="col" className="p-4 text-center">
                  {ch.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {SEVERITIES.map((sev) => (
              <tr key={sev} className="hover:bg-slate-900/20 transition-colors">
                <td className="p-4">
                  <span
                    className={`font-bold uppercase text-[10px] tracking-wide ${SEVERITY_COLORS[sev]}`}
                  >
                    {sev}
                  </span>
                </td>
                {CHANNELS.map((ch) => (
                  <td key={ch.key} className="p-4 text-center">
                    <div className="flex justify-center">
                      <Switch
                        checked={prefs[sev]?.[ch.key] || false}
                        onCheckedChange={() => handleToggle(sev, ch.key)}
                        aria-label={`Toggle ${ch.label} for ${sev} alerts`}
                      />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <motion.div whileTap={{ scale: 0.95 }} className="w-full">
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center space-x-1.5"
          >
            {success ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center space-x-1"
              >
                <Check className="h-4 w-4 text-white" />
                <span>Preferences Saved</span>
              </motion.span>
            ) : (
              <span>{loading ? "Updating..." : "Save Preferences"}</span>
            )}
          </Button>
        </motion.div>
      </div>
    </form>
  );
}
export default NotificationPreferencesForm;
