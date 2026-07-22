import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader.js";
import { ApprovalStepper } from "../../components/permits/ApprovalStepper.js";
import { ComplianceCheckPanel } from "../../components/permits/ComplianceCheckPanel.js";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "../../store/authStore.js";
import { UserRole } from "shared-types";
import { FileText, ArrowLeft, Check, X, Lock, Cpu } from "lucide-react";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";

export function PermitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const userRole = useAuthStore((state) => state.user?.role);
  
  const [permit, setPermit] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadPermitDetails = async () => {
    try {
      const res = await api.get(`/permits/${id}`);
      if (res.data?.success) {
        setPermit(res.data.data);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadPermitDetails();
  }, [id]);

  // Interval polling every 5s if complianceCheckResult is null
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (permit && !permit.complianceCheckResult) {
      interval = setInterval(() => {
        loadPermitDetails();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [permit]);

  const handleAction = async (action: "approve" | "reject" | "close") => {
    const comment = window.prompt(`Enter review comments for permit ${action}:`);
    if (comment === null) return; // cancelled

    setLoading(true);
    try {
      const res = await api.post(`/permits/${id}/${action}`, { comment });
      if (res.data?.success) {
        toast.success(`Permit ${action}ed successfully.`);
        loadPermitDetails();
      }
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || `Failed to ${action} permit.`);
    } finally {
      setLoading(false);
    }
  };

  if (!permit) {
    return <p className="text-center text-slate-500 text-xs py-12">Loading permit record...</p>;
  }

  const isSafetyOrAdmin = userRole === UserRole.ADMIN || userRole === UserRole.SAFETY_OFFICER;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center space-x-2 text-slate-450 hover:text-white transition">
        <ArrowLeft className="h-4 w-4" />
        <Link to="/app/permits" className="text-xs font-bold uppercase tracking-wider">Back to Permits</Link>
      </div>

      <PageHeader 
        title={permit.type} 
        subtitle={`Requested by ${permit.requesterId?.name || "Operator"} | Location: ${permit.zoneId?.name || "Boiler Room"}`}
      />

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Checklist and Stepper */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Checklist details */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider flex items-center">
              <FileText className="h-4 w-4 mr-2 text-indigo-400" /> Permit Safety Checklist
            </h3>

            <div className="space-y-2">
              {permit.checklist?.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center space-x-3 bg-slate-950/60 p-3 rounded-xl border border-slate-900 text-xs">
                  <div className={`p-1 rounded-full ${item.checked ? "bg-emerald-950/20 text-emerald-400" : "bg-slate-900 text-slate-600"}`}>
                    {item.checked ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                  </div>
                  <span className={`font-semibold ${item.checked ? "text-slate-200" : "text-slate-500 line-through"}`}>{item.item}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Stepper Approval Pipeline */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider">Approval Stepper Status</h3>
            <ApprovalStepper chain={permit.approvalChain} />
          </Card>
        </div>

        {/* Right Side: AI compliance panel & Controls */}
        <div className="space-y-6">
          
          {/* AI Compliance report */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider flex items-center">
              <Cpu className="h-4 w-4 mr-2 text-indigo-400" /> AI Compliance Analyzer
            </h3>
            <ComplianceCheckPanel result={permit.complianceCheckResult} />
          </Card>

          {/* Action triggers */}
          {isSafetyOrAdmin && permit.status === "PENDING" && (
            <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
              <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider">Administrative Sign-Off</h3>
              <div className="flex flex-col space-y-2.5">
                <Button onClick={() => handleAction("approve")} disabled={loading} className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold py-2.5 flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-500/10">
                  <Check className="h-4 w-4" /> <span>Grant Authorization</span>
                </Button>
                <Button onClick={() => handleAction("reject")} disabled={loading} className="bg-rose-650 hover:bg-rose-700 text-white font-bold py-2.5 flex items-center justify-center space-x-1.5 shadow-lg shadow-rose-500/10">
                  <X className="h-4 w-4" /> <span>Deny Permit</span>
                </Button>
              </div>
            </Card>
          )}

          {isSafetyOrAdmin && permit.status === "APPROVED" && (
            <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
              <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider">Permit Closure</h3>
              <Button onClick={() => handleAction("close")} disabled={loading} className="w-full bg-slate-950 border border-slate-850 hover:bg-slate-800 text-slate-300 font-bold py-2.5 flex items-center justify-center space-x-1.5">
                <Lock className="h-4 w-4 text-slate-500" /> <span>Close Permit File</span>
              </Button>
            </Card>
          )}

        </div>

      </div>
    </div>
  );
}
export default PermitDetailPage;
