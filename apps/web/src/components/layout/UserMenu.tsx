import { LogOut } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  
  const handleLogout = () => {
    clearAuth();
    window.location.href = "/login";
  };

  if (!user) {
    return (
      <div className="flex items-center space-x-4">
        <a 
          href="/login" 
          className="text-xs font-bold bg-slate-900 border border-slate-800 text-slate-350 hover:text-white px-3 py-1.5 rounded-lg transition-all"
        >
          Sign In
        </a>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-4">
      {/* Avatar details */}
      <div className="flex items-center space-x-3 border-l border-slate-900 pl-4">
        <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="hidden lg:block text-left">
          <p className="text-xs font-bold text-slate-200">{user.name}</p>
          <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">{user.role}</p>
        </div>
        <button 
          onClick={handleLogout}
          className="p-1.5 rounded hover:bg-slate-900 text-slate-400 hover:text-rose-400"
          title="Logout"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
