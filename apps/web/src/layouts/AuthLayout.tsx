import { ReactNode } from "react";
import { Shield } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-950 font-sans">
      {/* Left side brand banner (hidden on mobile) */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-indigo-950/80 via-slate-900 to-indigo-950 border-r border-slate-900 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>

        <div className="flex items-center space-x-3 relative z-10">
          <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg">
            <Shield className="h-6 w-6" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">SafeVision AI</span>
        </div>

        <div className="space-y-4 relative z-10 max-w-md">
          <h1 className="text-4xl font-extrabold text-white leading-tight">
            Industrial Safety Surveillance Reinvented.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Real-time compliance monitoring, predictive hazard assessments, and automated safety permits powered by computer vision.
          </p>
          <div className="pt-4">
            <a 
              href="/app/demo-guide" 
              className="inline-flex items-center space-x-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all"
            >
              <span>⭐ Open Demo Guide</span>
            </a>
          </div>
        </div>

        <div className="text-xs text-slate-500 relative z-10">
          &copy; 2026 SafeVision AI. Built for next-gen plant automation.
        </div>
      </div>

      {/* Right side form */}
      <div className="flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8 bg-slate-900/40 p-8 rounded-2xl border border-slate-900/60 backdrop-blur-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
