import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShieldCheck, ShieldAlert, Cpu } from "lucide-react";

interface ComplianceCheckPanelProps {
  result?: {
    recommendation: "APPROVE" | "REVIEW" | "REJECT_SUGGESTED";
    rationale: string;
    riskFlags: string[];
    violatedClauses?: {
      clause: string;
      citedSource: string;
      snippet?: string;
    }[];
  } | null;
}

export function ComplianceCheckPanel({ result }: ComplianceCheckPanelProps) {
  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-950/40 border border-slate-900 rounded-2xl text-center space-y-3">
        <Cpu className="h-6 w-6 text-indigo-400 animate-pulse" />
        <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider">AI Compliance Check in progress...</p>
        <p className="text-[10px] text-slate-550 leading-relaxed">Analyzing permit parameters against safety regulations and current zone risk indicators...</p>
      </div>
    );
  }

  const rec = result.recommendation;
  let colorClass = "border-amber-900/50 bg-amber-950/10 text-amber-400";
  let Icon = AlertTriangle;

  if (rec === "APPROVE") {
    colorClass = "border-emerald-900/50 bg-emerald-950/10 text-emerald-400";
    Icon = ShieldCheck;
  } else if (rec === "REJECT_SUGGESTED") {
    colorClass = "border-rose-900/50 bg-rose-955/10 text-rose-450";
    Icon = ShieldAlert;
  }

  return (
    <div className="space-y-6">
      {/* Recommendation Block */}
      <div className={`p-4 rounded-xl border flex items-start space-x-3.5 ${colorClass}`}>
        <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <div className="flex justify-between items-baseline">
            <h4 className="text-xs font-black uppercase tracking-wider">AI Suggestion: {rec}</h4>
          </div>
          <p className="text-xs text-slate-205 mt-1.5 leading-relaxed font-semibold">{result.rationale}</p>
          {rec === "REJECT_SUGGESTED" && (
            <p className="text-[10px] text-rose-400 font-bold uppercase mt-2">
              ⚠️ Human approver must make final decision — AI cannot auto-reject
            </p>
          )}
        </div>
      </div>

      {/* Risk Flags */}
      {result.riskFlags && result.riskFlags.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Flagged Risk Indicators</h4>
          <div className="flex flex-wrap gap-1.5">
            {result.riskFlags.map((flag) => (
              <Badge key={flag} variant="destructive" className="bg-rose-950/20 text-rose-400 border border-rose-900/30 text-[9px] uppercase font-bold">
                {flag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Violated Clauses */}
      {result.violatedClauses && result.violatedClauses.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Identified Regulatory Citations</h4>
          <div className="space-y-3">
            {result.violatedClauses.map((clause, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-900 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-start">
                  <p className="text-xs font-bold text-slate-200">{clause.clause}</p>
                  <Badge variant="outline" className="text-[9px] bg-slate-900 text-indigo-400 border-slate-800 font-bold truncate max-w-[150px]">
                    {clause.citedSource}
                  </Badge>
                </div>
                {clause.snippet && (
                  <p className="text-[10px] text-slate-450 leading-normal italic font-semibold">
                    &ldquo;{clause.snippet}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default ComplianceCheckPanel;
