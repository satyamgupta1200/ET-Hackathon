import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader";
import { IncidentStatusBadge } from "../../components/incidents/IncidentStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertOctagon, Plus, Calendar, User, MapPin } from "lucide-react";
import { api } from "../../lib/axios.js";

export function IncidentsListPage() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [zones, setZones] = useState<any[]>([]);
  const [zoneFilter, setZoneFilter] = useState("ALL");

  useEffect(() => {
    // Fetch zones for filter dropdown
    api.get("/zones").then((res) => {
      if (res.data?.success) setZones(res.data.data);
    }).catch(() => {});
  }, []);

  const loadIncidents = async () => {
    try {
      let query = "";
      const params = [];
      if (statusFilter !== "ALL") params.push(`status=${statusFilter}`);
      if (severityFilter !== "ALL") params.push(`severity=${severityFilter}`);
      if (zoneFilter !== "ALL") params.push(`zone=${zoneFilter}`);
      if (params.length > 0) query = `?${params.join("&")}`;

      const res = await api.get(`/incidents${query}`);
      if (res.data?.success) {
        setIncidents(res.data.data);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadIncidents();
  }, [statusFilter, severityFilter, zoneFilter]);

  const statuses = ["ALL", "REPORTED", "INVESTIGATING", "RESOLVED", "CLOSED"];
  const severities = ["ALL", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

  return (
    <div className="space-y-6 font-sans">
      <PageHeader 
        title="Incident Directory" 
        subtitle="Manage and analyze compliance violations and safety infractions"
        actionSlot={
          <Link to="/app/incidents/new">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/20">
              <Plus className="h-4 w-4 mr-2" /> Report Incident
            </Button>
          </Link>
        }
      />

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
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

        <div>
          <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Filter Severity</label>
          <select 
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
          >
            {severities.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Filter Zone</label>
          <select 
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
          >
            <option value="ALL">ALL ZONES</option>
            {zones.map((z) => <option key={z._id} value={z._id}>{z.name}</option>)}
          </select>
        </div>
      </div>

      {/* List Table */}
      <div className="hidden md:block bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-950/40">
              <th className="p-4">Incident Details</th>
              <th className="p-4">Zone</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Assigned Officer</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {incidents.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-slate-500 text-xs">No incidents match active filters.</td>
              </tr>
            ) : (
              incidents.map((i) => (
                <tr key={i._id} className="hover:bg-slate-900/40 cursor-pointer text-xs text-slate-350 transition">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-slate-950 rounded border border-slate-850 text-slate-400">
                        <AlertOctagon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">{i.type}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{new Date(i.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">{i.zoneId?.name || "Unassigned"}</td>
                  <td className="p-4">
                    <Badge variant={i.severity === "CRITICAL" ? "destructive" : "outline"} className="text-[9px] uppercase font-bold">
                      {i.severity}
                    </Badge>
                  </td>
                  <td className="p-4">{i.assignedOfficer?.name || "None"}</td>
                  <td className="p-4">
                    <IncidentStatusBadge status={i.status} />
                  </td>
                  <td className="p-4 text-right">
                    <Link to={`/app/incidents/${i._id}`}>
                      <Button size="sm" className="bg-slate-950 border border-slate-850 hover:bg-indigo-600 text-slate-300 hover:text-white font-bold transition">
                        View Details
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards List on Mobile */}
      <div className="block md:hidden space-y-4">
        {incidents.map((i) => (
          <div key={i._id} className="bg-slate-900/40 border border-slate-900 rounded-xl p-4 space-y-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <AlertOctagon className="h-5 w-5 text-indigo-400" />
                <div>
                  <h4 className="text-sm font-bold text-white">{i.type}</h4>
                  <div className="flex items-center space-x-1.5 text-[9px] text-slate-500 font-bold mt-0.5">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(i.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <IncidentStatusBadge status={i.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-slate-850 pt-3">
              <div className="flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-300">{i.zoneId?.name || "Global"}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <User className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-300">{i.assignedOfficer?.name || "None"}</span>
              </div>
            </div>

            <Link to={`/app/incidents/${i._id}`} className="block">
              <Button className="w-full bg-slate-950 hover:bg-indigo-600 text-slate-300 font-bold text-xs py-2 transition">
                View Details
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
export default IncidentsListPage;
