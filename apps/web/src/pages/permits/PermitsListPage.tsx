import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, AlertTriangle, ShieldCheck } from "lucide-react";
import { api } from "../../lib/axios.js";
import { PermitFormWizard } from "../../components/permits/PermitFormWizard.js";

export function PermitsListPage() {
  const [permits, setPermits] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const loadPermits = async () => {
    try {
      let query = "";
      const params = [];
      if (statusFilter !== "ALL") params.push(`status=${statusFilter}`);
      if (typeFilter !== "ALL") params.push(`type=${typeFilter}`);
      if (params.length > 0) query = `?${params.join("&")}`;

      const res = await api.get(`/permits${query}`);
      if (res.data?.success) {
        setPermits(res.data.data.permits || res.data.data);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadPermits();
  }, [statusFilter, typeFilter]);

  const getDaysRemaining = (validTo: string) => {
    const remainingMs = new Date(validTo).getTime() - Date.now();
    const remainingDays = Math.ceil(remainingMs / (1000 * 60 * 60 * 24));
    return remainingDays;
  };

  const statuses = ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CLOSED"];
  const types = ["ALL", "HOT_WORK", "CONFINED_SPACE", "ELECTRICAL", "HEIGHTS", "CHEMICAL"];

  return (
    <div className="space-y-6 font-sans">
      <PageHeader 
        title="Active Authorizations" 
        subtitle="Review, approve, and track active work permits across restricted zones"
        actionSlot={
          <Button onClick={() => setIsWizardOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/20">
            <Plus className="h-4 w-4 mr-2" /> Request Permit
          </Button>
        }
      />

      {/* Filter Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
        <div>
          <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Filter Type</label>
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
          >
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Filter Status</label>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
          >
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Permits Grid/Table */}
      <div className="hidden md:block bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-950/40">
              <th className="p-4">Permit Details</th>
              <th className="p-4">Zone</th>
              <th className="p-4">Validity Window</th>
              <th className="p-4">Time Remaining</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {permits.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-slate-500 text-xs">No permits match active filters.</td>
              </tr>
            ) : (
              permits.map((p) => {
                const days = getDaysRemaining(p.validTo);
                const isExpiring = days <= 1;

                return (
                  <tr key={p._id} className="hover:bg-slate-900/40 cursor-pointer text-xs text-slate-350 transition">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-slate-950 rounded border border-slate-850 text-slate-400">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{p.type}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Requested by {p.requesterId?.name || "John Operator"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{p.zoneId?.name || "Boiler Room"}</td>
                    <td className="p-4 font-mono text-[10px]">
                      {new Date(p.validFrom).toLocaleDateString()} - {new Date(p.validTo).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {days < 0 ? (
                        <span className="text-rose-500 font-bold">Expired</span>
                      ) : (
                        <span className={`font-bold flex items-center space-x-1 ${isExpiring ? "text-rose-455 font-black animate-pulse" : "text-emerald-400"}`}>
                          {isExpiring ? <AlertTriangle className="h-3.5 w-3.5 text-rose-455 mr-1" /> : <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 mr-1" />}
                          <span>{days} {days === 1 ? "day" : "days"}</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <Badge className={`text-[9px] font-black uppercase tracking-wider rounded-full border px-2.5 py-0.5 ${
                        p.status === "APPROVED" 
                          ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/30" 
                          : p.status === "PENDING"
                          ? "bg-amber-950/20 text-amber-400 border-amber-900/30"
                          : p.status === "REJECTED"
                          ? "bg-rose-950/20 text-rose-400 border-rose-900/30"
                          : "bg-slate-800 text-slate-400 border-slate-800"
                      }`}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Link to={`/app/permits/${p._id}`}>
                        <Button size="sm" className="bg-slate-950 border border-slate-850 hover:bg-indigo-650 text-slate-300 hover:text-white font-bold transition">
                          View Details
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Cards List on Mobile */}
      <div className="block md:hidden space-y-4">
        {permits.map((p) => {
          const days = getDaysRemaining(p.validTo);
          return (
            <div key={p._id} className="bg-slate-900/40 border border-slate-900 rounded-xl p-4 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h4 className="text-sm font-bold text-white">{p.type}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Requester: {p.requesterId?.name || "Operator"}</p>
                  </div>
                </div>
                <Badge className={`text-[8px] uppercase font-black ${
                  p.status === "APPROVED" ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/30" : "bg-slate-800 text-slate-400"
                }`}>
                  {p.status}
                </Badge>
              </div>

              <div className="flex justify-between items-center text-[10px] border-t border-slate-850 pt-3">
                <span className="text-slate-450">Zone: <strong className="text-slate-200">{p.zoneId?.name || "Boiler Room"}</strong></span>
                <span className="text-slate-450">Remaining: <strong className={days <= 1 ? "text-rose-455 font-bold" : "text-emerald-400 font-bold"}>{days < 0 ? "Expired" : `${days}d`}</strong></span>
              </div>

              <Link to={`/app/permits/${p._id}`} className="block">
                <Button className="w-full bg-slate-950 hover:bg-indigo-650 text-slate-350 font-bold text-xs py-2">
                  View Details
                </Button>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Wizard Dialog Form */}
      <PermitFormWizard 
        isOpen={isWizardOpen} 
        onClose={() => setIsWizardOpen(false)} 
        onSuccess={loadPermits} 
      />
    </div>
  );
}
export default PermitsListPage;
