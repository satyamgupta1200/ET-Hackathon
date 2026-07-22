import { useState, useEffect } from "react";
import { Bell, AlertTriangle } from "lucide-react";
import { getSocket } from "../../lib/socket.js";
import { useAuthStore } from "../../store/authStore.js";

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestAlerts, setLatestAlerts] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const socket = getSocket(token);

    socket.on("new_alert", (alert: any) => {
      setLatestAlerts((prev) => [alert, ...prev].slice(0, 5));
      setUnreadCount((c) => c + 1);
    });

    // Fetch initial unresolved alerts
    fetch("http://localhost:4000/api/v1/alerts?limit=5", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setLatestAlerts(data.data.alerts);
          setUnreadCount(data.data.alerts.length);
        }
      })
      .catch(() => {});

    return () => {
      socket.off("new_alert");
    };
  }, [user]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0); // clear count on open
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={toggleDropdown}
        className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white relative"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-2 space-y-2">
          <div className="px-3 py-1.5 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
            Unresolved Incidents ({latestAlerts.length})
          </div>
          <div className="max-h-60 overflow-y-auto space-y-1">
            {latestAlerts.length === 0 ? (
              <div className="p-3 text-xs text-slate-500 text-center">No active safety warnings.</div>
            ) : (
              latestAlerts.map((alert) => (
                <div key={alert._id} className="p-2 rounded hover:bg-slate-950 flex items-start space-x-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-200">{alert.type}</p>
                    <p className="text-slate-400 text-[10px] truncate max-w-[220px]">{alert.recommendedAction}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
