import { motion } from "framer-motion";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { listStagger, itemFade } from "../../lib/motionVariants.js";

interface ApprovalStep {
  role: string;
  approver?: {
    name: string;
  };
  status: "APPROVED" | "REJECTED" | "PENDING";
  comment?: string;
  updatedAt?: string;
}

interface ApprovalStepperProps {
  chain?: ApprovalStep[];
}

export function ApprovalStepper({ chain }: ApprovalStepperProps) {
  // If no approval stepper chain is present (or empty), render a default visual mockup pipeline
  const steps = chain && chain.length > 0 ? chain : [
    { role: "Safety Officer", status: "APPROVED", approver: { name: "Sarah Officer" }, comment: "Checklist items verified, LOTO checklist completed.", updatedAt: new Date().toISOString() },
    { role: "Plant Manager / Admin", status: "PENDING", comment: "Awaiting final confirmation review." }
  ];

  return (
    <motion.div 
      variants={listStagger}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 gap-6 relative"
    >
      {steps.map((step: any, idx: number) => {
        const norm = step.status.toUpperCase();
        
        let colorClass = "border-slate-800 bg-slate-950 text-slate-500";
        let Icon = HelpCircle;

        if (norm === "APPROVED") {
          colorClass = "border-emerald-900 bg-emerald-950/10 text-emerald-400";
          Icon = CheckCircle2;
        } else if (norm === "REJECTED") {
          colorClass = "border-rose-900 bg-rose-955/10 text-rose-450";
          Icon = XCircle;
        }

        return (
          <motion.div 
            key={idx} 
            variants={itemFade}
            className={`p-4 rounded-xl border flex items-start space-x-3.5 ${colorClass}`}
          >
            <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <h4 className="text-xs font-black uppercase tracking-wider">{step.role}</h4>
                {step.updatedAt && (
                  <span className="text-[9px] text-slate-550 font-bold">{new Date(step.updatedAt).toLocaleDateString()}</span>
                )}
              </div>
              
              {step.approver && (
                <p className="text-[10px] text-slate-400 mt-1 font-semibold">Reviewed by: {step.approver.name}</p>
              )}

              {step.comment ? (
                <p className="text-xs text-slate-300 mt-2 bg-slate-900/40 p-2 rounded border border-slate-850 italic font-semibold leading-relaxed">
                  {step.comment}
                </p>
              ) : (
                <p className="text-xs text-slate-500 mt-2 italic">Awaiting action...</p>
              )}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
export default ApprovalStepper;
