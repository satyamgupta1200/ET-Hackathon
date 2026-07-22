import { Menu } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs.js";
import { NotificationBell } from "./NotificationBell.js";
import { UserMenu } from "./UserMenu.js";

interface HeaderProps {
  toggleSidebar: () => void;
}

export function Header({ toggleSidebar }: HeaderProps) {
  return (
    <header className="h-16 border-b border-slate-900 bg-slate-950/60 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center space-x-4">
        {/* Toggle trigger for mobile drawers */}
        <button 
          onClick={toggleSidebar} 
          className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Breadcrumb Navigation */}
        <Breadcrumbs />
      </div>

      <div className="flex items-center space-x-6">


        {/* Real-time Alerts Notification Bell */}
        <NotificationBell />

        {/* Avatar Dropdown Menu & Theme Controller */}
        <UserMenu />
      </div>
    </header>
  );
}
