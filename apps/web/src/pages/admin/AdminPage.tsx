import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { UserRole } from "shared-types";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "../../components/common/PageHeader.js";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserManagementTable } from "../../components/admin/UserManagementTable.js";
import { ThresholdConfigForm } from "../../components/admin/ThresholdConfigForm.js";
import { AuditLogTable } from "../../components/admin/AuditLogTable.js";
import { SystemHealthPanel } from "../../components/admin/SystemHealthPanel.js";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { 
  Users, Sliders, Shield, Play, Square, AlertOctagon, 
  MapPin, Activity, Trash2, Edit 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function AdminPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  
  // Guard Check
  useEffect(() => {
    if (user && user.role !== UserRole.ADMIN) {
      toast.error("Unauthorized. Admin access only.");
      navigate("/app/dashboard");
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState("users");

  // Zone CRUD states
  const [zones, setZones] = useState<any[]>([]);
  const [zoneName, setZoneName] = useState("");
  const [zoneWeight, setZoneWeight] = useState(1);
  const [zoneMask, setZoneMask] = useState(false);
  const [zoneRestricted, setZoneRestricted] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);

  // Simulator states
  const [simScenario, setSimScenario] = useState("GAS_LEAK");
  const [simStatus, setSimStatus] = useState<"active" | "idle">("idle");

  const loadZones = async () => {
    try {
      const res = await api.get("/zones");
      if (res.data?.success) {
        setZones(res.data.data.zones || res.data.data);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadZones();
  }, []);

  const handleZoneSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim()) return;

    const payload = {
      name: zoneName,
      riskWeight: zoneWeight,
      requiresMask: zoneMask,
      isRestricted: zoneRestricted,
      coordinates: [0, 0] // Mock default coords
    };

    try {
      if (editingZoneId) {
        await api.patch(`/zones/${editingZoneId}`, payload);
        toast.success("Zone updated successfully.");
      } else {
        await api.post("/zones", payload);
        toast.success("Zone created successfully.");
      }
      setZoneName("");
      setZoneWeight(1);
      setZoneMask(false);
      setZoneRestricted(false);
      setEditingZoneId(null);
      loadZones();
    } catch (err: any) {
      toast.error("Failed to save zone settings.");
    }
  };

  const handleZoneEdit = (z: any) => {
    setEditingZoneId(z._id);
    setZoneName(z.name);
    setZoneWeight(z.riskWeight || 1);
    setZoneMask(z.requiresMask || false);
    setZoneRestricted(z.isRestricted || false);
  };

  const handleZoneDelete = async (zoneId: string) => {
    if (!window.confirm("Are you sure you want to delete this zone?")) return;

    try {
      const res = await api.delete(`/zones/${zoneId}`);
      if (res.data?.success) {
        toast.success("Zone deleted successfully.");
        loadZones();
      }
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error(err.response.data?.error?.message || "Zone has active dependents.");
      } else {
        toast.error("Failed to delete zone.");
      }
    }
  };

  const handleSimToggle = async (action: "start" | "stop") => {
    try {
      const res = await api.post(`/admin/simulator/${action}`);
      if (res.data?.success) {
        setSimStatus(action === "start" ? "active" : "idle");
        toast.success(res.data.data.message || `Simulator ${action}ed.`);
      }
    } catch (e) {
      toast.error("Simulator operation failed.");
    }
  };

  const handleInjectScenario = async () => {
    try {
      const res = await api.post("/admin/simulator/trigger-scenario", { scenario: simScenario });
      if (res.data?.success) {
        toast.success(`Injected scenario: ${simScenario}`);
      }
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error(err.response.data?.error?.message || "Zone busy — a scenario is already active in this zone.");
      } else {
        toast.error(err.response?.data?.error?.message || "Scenario injection failed.");
      }
    }
  };

  if (user?.role !== UserRole.ADMIN) {
    return null; // redirecting
  }

  return (
    <div className="space-y-6 font-sans">
      <PageHeader
        title="Admin Control Center"
        subtitle="Configure enterprise parameters, trigger simulated incidents, and audit user logs"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-900 border border-slate-800 grid grid-cols-2 md:grid-cols-6 p-1 h-auto mb-6 gap-1">
          <TabsTrigger value="users" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <Users className="h-3.5 w-3.5 mr-1" /> Users
          </TabsTrigger>
          <TabsTrigger value="zones" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <MapPin className="h-3.5 w-3.5 mr-1" /> Zones
          </TabsTrigger>
          <TabsTrigger value="thresholds" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <Sliders className="h-3.5 w-3.5 mr-1" /> Thresholds
          </TabsTrigger>
          <TabsTrigger value="simulator" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <Play className="h-3.5 w-3.5 mr-1" /> Simulator
          </TabsTrigger>
          <TabsTrigger value="audit" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <Activity className="h-3.5 w-3.5 mr-1" /> Audit Log
          </TabsTrigger>
          <TabsTrigger value="health" className="text-[10px] py-2 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">
            <Shield className="h-3.5 w-3.5 mr-1" /> Health
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          {/* Tab 1: Users */}
          {activeTab === "users" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="p-6 bg-slate-900/40 border-slate-900">
                <UserManagementTable />
              </Card>
            </motion.div>
          )}

          {/* Tab 2: Zones CRUD */}
          {activeTab === "zones" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4 lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider">Registered Zones</h3>
                <div className="overflow-x-auto border border-slate-950 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-bold bg-slate-950 uppercase tracking-wider">
                        <th className="p-3">Zone Name</th>
                        <th className="p-3">Risk Weight</th>
                        <th className="p-3">Requires Mask</th>
                        <th className="p-3">Restricted</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {zones.map((z) => (
                        <tr key={z._id} className="hover:bg-slate-900/10 text-slate-350">
                          <td className="p-3 font-bold text-white">{z.name}</td>
                          <td className="p-3 font-mono">{z.riskWeight || 1.0}</td>
                          <td className="p-3">{z.requiresMask ? "Yes" : "No"}</td>
                          <td className="p-3">{z.isRestricted ? "Yes" : "No"}</td>
                          <td className="p-3 text-right space-x-2">
                            <Button size="sm" variant="ghost" onClick={() => handleZoneEdit(z)} className="text-slate-400 p-1"><Edit className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => handleZoneDelete(z._id)} className="text-rose-500 p-1"><Trash2 className="h-4 w-4" /></Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Zone Form */}
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4 h-fit">
                <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider">
                  {editingZoneId ? "Edit Factory Zone" : "Create Factory Zone"}
                </h3>
                <form onSubmit={handleZoneSave} className="space-y-4">
                  <div>
                    <label htmlFor="zone-name-input" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Zone Name</label>
                    <input
                      id="zone-name-input"
                      type="text"
                      value={zoneName}
                      onChange={(e) => setZoneName(e.target.value)}
                      required
                      placeholder="e.g. Chemical Vat Room"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="zone-weight-input" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Risk Factor Weight ({zoneWeight})</label>
                    <input
                      id="zone-weight-input"
                      type="range"
                      min={1}
                      max={5}
                      step={0.5}
                      value={zoneWeight}
                      onChange={(e) => setZoneWeight(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  <div className="flex items-center space-x-3 bg-slate-950 p-3 rounded-xl border border-slate-850">
                    <input
                      id="zone-mask-check"
                      type="checkbox"
                      checked={zoneMask}
                      onChange={(e) => setZoneMask(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-0 focus:ring-offset-0"
                    />
                    <label htmlFor="zone-mask-check" className="text-xs text-slate-300 font-bold cursor-pointer">Requires PPE Respirator Mask</label>
                  </div>

                  <div className="flex items-center space-x-3 bg-slate-950 p-3 rounded-xl border border-slate-850">
                    <input
                      id="zone-restrict-check"
                      type="checkbox"
                      checked={zoneRestricted}
                      onChange={(e) => setZoneRestricted(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-0 focus:ring-offset-0"
                    />
                    <label htmlFor="zone-restrict-check" className="text-xs text-slate-300 font-bold cursor-pointer">Access Restricted Zone</label>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    {editingZoneId && (
                      <Button type="button" onClick={() => { setEditingZoneId(null); setZoneName(""); }} variant="ghost" className="flex-1 text-slate-400 text-xs">Cancel</Button>
                    )}
                    <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 rounded-xl">
                      {editingZoneId ? "Commit Changes" : "Create Zone"}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}

          {/* Tab 3: Thresholds */}
          {activeTab === "thresholds" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="p-6 bg-slate-900/40 border-slate-900 max-w-2xl mx-auto">
                <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider mb-4">Configurable Thresholds</h3>
                <ThresholdConfigForm />
              </Card>
            </motion.div>
          )}

          {/* Tab 4: Simulator Control */}
          {activeTab === "simulator" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Loop start/stop toggle */}
              <Card className="p-6 bg-slate-900/40 border-slate-900 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider">Simulator Status Loop</h3>
                    <Badge
                      variant={simStatus === "active" ? "default" : "secondary"}
                      className={simStatus === "active"
                        ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 text-[9px] font-bold uppercase"
                        : "bg-slate-800/40 text-slate-500 border border-slate-700/30 text-[9px] font-bold uppercase"
                      }
                    >
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${simStatus === "active" ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                      {simStatus === "active" ? "Active" : "Idle"}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                    Triggering random walk walks on all seeded sensor nodes to feed real-time charts.
                  </p>
                </div>
                <div className="pt-6 flex space-x-3">
                  <Button onClick={() => handleSimToggle("start")} className="flex-1 bg-indigo-650 hover:bg-indigo-755 text-white font-bold py-2 rounded-xl">
                    <Play className="h-4 w-4 mr-2" /> Start Simulator
                  </Button>
                  <Button onClick={() => handleSimToggle("stop")} className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-850 py-2 rounded-xl">
                    <Square className="h-4 w-4 mr-2" /> Stop Simulator
                  </Button>
                </div>
              </Card>

              {/* Scenarios injection panel */}
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
                <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider flex items-center">
                  <AlertOctagon className="h-4 w-4 mr-2 text-rose-500" /> Scenario Injector
                </h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="sim-scenario-select" className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Injected Sequence Pattern</label>
                    <select
                      id="sim-scenario-select"
                      value={simScenario}
                      onChange={(e) => setSimScenario(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
                    >
                      <option value="GAS_LEAK">GAS LEAK ACCIDENT</option>
                      <option value="MACHINE_OVERHEAT">MACHINE OVERHEAT INCIDENT</option>
                      <option value="FIRE_OUTBREAK">FIRE OUTBREAK DISASTER</option>
                    </select>
                  </div>
                  <Button onClick={handleInjectScenario} className="w-full bg-indigo-650 hover:bg-indigo-755 text-white font-bold py-2 rounded-xl">
                    Inject Scenario
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Tab 5: Audit Log */}
          {activeTab === "audit" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="p-6 bg-slate-900/40 border-slate-900">
                <AuditLogTable />
              </Card>
            </motion.div>
          )}

          {/* Tab 6: System Health */}
          {activeTab === "health" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
                <h3 className="text-xs font-bold text-slate-202 uppercase tracking-wider mb-4">Diagnostics Health check panel</h3>
                <SystemHealthPanel />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </Tabs>
    </div>
  );
}
export default AdminPage;
