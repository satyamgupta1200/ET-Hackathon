import { useState, useEffect } from "react";
import { getPreferredTheme, applyTheme, ThemeMode } from "../../lib/theme.js";
import { Sun, Moon, Laptop } from "lucide-react";

export function AppearanceForm() {
  const [theme, setTheme] = useState<ThemeMode>("system");

  useEffect(() => {
    setTheme(getPreferredTheme());
  }, []);

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
    applyTheme(mode);
  };

  const options = [
    { mode: "light" as const, label: "Light Mode", Icon: Sun },
    { mode: "dark" as const, label: "Dark Mode", Icon: Moon },
    { mode: "system" as const, label: "System Sync", Icon: Laptop },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {options.map(({ mode, label, Icon }) => {
          const isSelected = theme === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handleThemeChange(mode)}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center space-y-2 text-center transition-all ${
                isSelected 
                  ? "bg-indigo-950/40 text-indigo-400 border-indigo-500 shadow-lg shadow-indigo-500/5" 
                  : "bg-slate-950 border-slate-850 text-slate-400 hover:text-white hover:border-slate-800"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
export default AppearanceForm;
