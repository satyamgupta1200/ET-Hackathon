import { PageHeader } from "../components/common/PageHeader";
import { Button } from "@/components/ui/button";

export function DesignSystemPage() {
  const riskLevels = ["SAFE", "LOW", "MODERATE", "HIGH", "CRITICAL"];

  return (
    <div className="space-y-8 font-sans">
      <PageHeader 
        title="SafeVision Design System Primitives" 
        subtitle="Visual QA audit panel for colors, typography, buttons, and status indicator components" 
      />

      {/* Color Palette */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Theme Colors</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="p-4 bg-indigo-650 rounded-xl border border-indigo-500/20 text-xs font-bold text-white">
            Indigo Primary (650)
          </div>
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs font-bold text-slate-200">
            Slate Charcoal (900)
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 text-xs font-bold text-slate-300">
            Slate Jet (950)
          </div>
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-900 text-xs font-bold text-slate-400">
            Charcoal Transparent
          </div>
          <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-xl text-xs font-bold">
            Success Green Accent
          </div>
        </div>
      </section>

      {/* Risk Metrics Palette */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">HSE Risk Scales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {riskLevels.map((lvl) => (
            <div key={lvl} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">LEVEL</span>
              <p className="text-sm font-black text-white">{lvl}</p>
              <div className={`h-1.5 w-full rounded-full ${
                lvl === "SAFE" ? "bg-emerald-500" :
                lvl === "LOW" ? "bg-cyan-500" :
                lvl === "MODERATE" ? "bg-amber-500" :
                lvl === "HIGH" ? "bg-orange-500" : "bg-rose-500"
              }`} />
            </div>
          ))}
        </div>
      </section>

      {/* Action Triggers */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Action Triggers (Buttons)</h3>
        <div className="flex flex-wrap gap-4 items-center">
          <Button className="bg-indigo-650 hover:bg-indigo-755 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-lg shadow-indigo-500/10">
            Primary Indigo Button
          </Button>
          <Button className="bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-850 font-bold text-xs py-2 px-4 rounded-xl">
            Secondary Border Button
          </Button>
          <Button variant="ghost" className="text-rose-500 hover:bg-rose-955/10 font-bold text-xs py-2 px-4 rounded-xl">
            Destructive Red Button
          </Button>
        </div>
      </section>
    </div>
  );
}
export default DesignSystemPage;
