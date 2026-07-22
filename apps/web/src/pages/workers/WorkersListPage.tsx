import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader.js";
import { Button } from "@/components/ui/button";
import { WorkerFormDialog } from "../../components/workers/WorkerFormDialog.js";
import { useAuthStore } from "../../store/authStore.js";
import { UserRole } from "shared-types";
import { Plus, Search, Trash2, Edit } from "lucide-react";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";

export function WorkersListPage() {
  const userRole = useAuthStore((state) => state.user?.role);
  const [workers, setWorkers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedWorker, setSelectedWorker] = useState<any | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const loadWorkers = async () => {
    try {
      const res = await api.get(`/workers?search=${search}`);
      if (res.data?.success) {
        setWorkers(res.data.data.workers);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadWorkers();
  }, [search]);

  const handleDelete = async (workerId: string) => {
    if (!window.confirm("Are you sure you want to archive this worker file?")) return;
    try {
      await api.delete(`/workers/${workerId}`);
      toast.success("Worker archived successfully.");
      loadWorkers();
    } catch (e) {
      toast.error("Failed to archive worker.");
    }
  };

  const handleEdit = (w: any, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedWorker(w);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedWorker(null);
    setIsFormOpen(true);
  };

  const isSafetyOrAdmin = userRole === UserRole.ADMIN || userRole === UserRole.SAFETY_OFFICER;

  return (
    <div className="space-y-6 font-sans">
      <PageHeader 
        title="Personnel Directory" 
        subtitle="Manage facility operators, safety certifications, and track PPE compliance statuses"
        actionSlot={
          isSafetyOrAdmin && (
            <Button onClick={handleAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/20">
              <Plus className="h-4 w-4 mr-2" /> Enroll Worker
            </Button>
          )
        }
      />

      {/* Search Bar */}
      <div className="relative bg-slate-900/40 p-4 border border-slate-900 rounded-xl flex items-center">
        <Search className="absolute left-7 h-4 w-4 text-slate-500" />
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search personnel by name or trade..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
        />
      </div>

      {/* Grid view / Table */}
      <div className="hidden md:block bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-950/40">
              <th className="p-4">Staff Member</th>
              <th className="p-4">Employee ID</th>
              <th className="p-4">Trade</th>
              <th className="p-4">Zone Assignment</th>
              <th className="p-4">PPE Compliance</th>
              {isSafetyOrAdmin && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {workers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-slate-500 text-xs">No workers found.</td>
              </tr>
            ) : (
              workers.map((w) => (
                <tr key={w._id} className="hover:bg-slate-900/40 cursor-pointer text-xs text-slate-350 transition">
                  <td className="p-4 font-bold text-white flex items-center space-x-3">
                    <img 
                      src={w.photoUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${w.employeeId}`} 
                      alt={w.name} 
                      className="w-8 h-8 rounded-full border border-slate-800 object-cover"
                    />
                    <Link to={`/app/workers/${w._id}`} className="hover:underline">{w.name}</Link>
                  </td>
                  <td className="p-4">{w.employeeId}</td>
                  <td className="p-4">{w.trade}</td>
                  <td className="p-4">{w.zoneId?.name || "Unassigned"}</td>
                  <td className="p-4">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                      w.ppeComplianceStatus === "COMPLIANT" 
                        ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" 
                        : "bg-rose-950/40 text-rose-400 border border-rose-900/30"
                    }`}>
                      {w.ppeComplianceStatus || "COMPLIANT"}
                    </span>
                  </td>
                  {isSafetyOrAdmin && (
                    <td className="p-4 text-right space-x-2" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="ghost" onClick={(e) => handleEdit(w, e)} className="text-slate-400 hover:text-white p-1">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(w._id)} className="text-rose-500 hover:text-rose-400 p-1">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards list on Mobile */}
      <div className="block md:hidden space-y-4">
        {workers.map((w) => (
          <div key={w._id} className="bg-slate-900/40 border border-slate-900 rounded-xl p-4 space-y-4">
            <div className="flex items-center space-x-3">
              <img 
                src={w.photoUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${w.employeeId}`} 
                alt={w.name} 
                className="w-10 h-10 rounded-full border border-slate-800 object-cover"
              />
              <div className="flex-1 min-w-0">
                <Link to={`/app/workers/${w._id}`} className="text-sm font-bold text-white hover:underline block truncate">{w.name}</Link>
                <p className="text-[10px] text-slate-500 mt-0.5 font-bold uppercase">{w.trade} | {w.employeeId}</p>
              </div>
            </div>

            <div className="flex justify-between items-center text-[10px] border-t border-slate-850 pt-3">
              <span className="text-slate-400">Zone: <strong className="text-slate-200">{w.zoneId?.name || "Unassigned"}</strong></span>
              <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                w.ppeComplianceStatus === "COMPLIANT" 
                  ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" 
                  : "bg-rose-950/40 text-rose-400 border border-rose-900/30"
              }`}>
                {w.ppeComplianceStatus || "COMPLIANT"}
              </span>
            </div>

            <div className="flex gap-2">
              <Link to={`/app/workers/${w._id}`} className="flex-1">
                <Button className="w-full bg-slate-950 hover:bg-indigo-650 text-slate-300 font-bold text-xs py-2">
                  View File
                </Button>
              </Link>
              {isSafetyOrAdmin && (
                <>
                  <Button onClick={(e) => handleEdit(w, e)} className="bg-slate-900 hover:bg-slate-800 text-slate-400 p-2">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button onClick={() => handleDelete(w._id)} className="bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 p-2">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Form Dialog */}
      <WorkerFormDialog 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        worker={selectedWorker} 
        onSuccess={loadWorkers} 
      />
    </div>
  );
}
export default WorkersListPage;
