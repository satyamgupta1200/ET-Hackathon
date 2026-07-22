import { NavLink } from "react-router-dom";
import { 
  Shield, 
  LayoutDashboard, 
  Activity, 
  AlertTriangle, 
  BarChart3, 
  AlertOctagon, 
  Users, 
  FileText, 
  MessageSquareCode, 
  Lock, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Map,
  Star
} from "lucide-react";
import { UserRole } from "shared-types";
import { RoleGuard } from "../routing/RoleGuard.js";

interface SidebarProps {
  collapsed: boolean;
  toggleSidebar: () => void;
}

export function Sidebar({ collapsed, toggleSidebar }: SidebarProps) {
  const items = [
    { to: "/app/demo-guide", label: "Demo Guide", icon: Star },
    { to: "/app/health-check", label: "Health Check", icon: Activity },
    { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/sensors", label: "Sensors Feed", icon: Activity },
    { to: "/app/alerts", label: "Alerts", icon: AlertTriangle },
    { to: "/app/heatmap", label: "Factory Map", icon: Map },
    { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/app/incidents", label: "Incidents", icon: AlertOctagon },
    { to: "/app/workers", label: "Workers", icon: Users },
    { to: "/app/permits", label: "Permits", icon: FileText },
    { to: "/app/copilot", label: "Safety Copilot", icon: MessageSquareCode },
    { to: "/app/settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside 
      className={`border-r border-slate-900 bg-slate-950/80 backdrop-blur-md flex flex-col justify-between transition-all duration-300 ${collapsed ? "w-16" : "w-64"}`}
    >
      <div className="flex-1 flex flex-col">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-900">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="bg-indigo-600 p-1.5 rounded text-white flex-shrink-0">
              <Shield className="h-5 w-5" />
            </div>
            {!collapsed && (
              <span className="font-bold text-sm tracking-tight text-white animate-fade-in">
                SafeVision AI
              </span>
            )}
          </div>
          <button 
            onClick={toggleSidebar} 
            className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Links list */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-900"}`
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}

          {/* Admin link protected by RoleGuard */}
          <RoleGuard allowedRoles={[UserRole.ADMIN]}>
            <NavLink
              to="/app/admin"
              className={({ isActive }) => 
                `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-900"}`
              }
            >
              <Lock className="h-4 w-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">Admin Controls</span>}
            </NavLink>
          </RoleGuard>
        </nav>
      </div>

      {!collapsed && (
        <div className="p-4 border-t border-slate-900 text-[10px] text-slate-600 text-center">
          v1.0.0 Monorepo Standard
        </div>
      )}
    </aside>
  );
}
