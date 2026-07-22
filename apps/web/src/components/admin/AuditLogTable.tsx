import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function AuditLogTable() {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  
  // Filter states
  const [actionFilter, setActionFilter] = useState("");
  const [fromFilter, setFromFilter] = useState("");
  const [toFilter, setToFilter] = useState("");

  const loadAuditLogs = async () => {
    try {
      let query = `?page=${page}&limit=12`;
      if (actionFilter) query += `&action=${actionFilter}`;
      if (fromFilter) query += `&from=${fromFilter}`;
      if (toFilter) query += `&to=${toFilter}`;

      const res = await api.get(`/admin/audit-logs${query}`);
      if (res.data?.success) {
        setLogs(res.data.data.logs);
        setPages(res.data.data.pages);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadAuditLogs();
  }, [page, actionFilter, fromFilter, toFilter]);

  const actions = ["", "UPDATE_USER_ROLE", "DELETE_SENSOR", "START_SIMULATOR", "TRIGGER_SCENARIO"];

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950 p-4 border border-slate-900 rounded-xl text-xs">
        <div>
          <label className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-2">Filter Action</label>
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-205 outline-none"
          >
            <option value="">ALL ACTIONS</option>
            {actions.filter(Boolean).map((act) => <option key={act} value={act}>{act}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-2">From Date</label>
          <input
            type="date"
            value={fromFilter}
            onChange={(e) => { setFromFilter(e.target.value); setPage(1); }}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-202 outline-none"
          />
        </div>

        <div>
          <label className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-2">To Date</label>
          <input
            type="date"
            value={toFilter}
            onChange={(e) => { setToFilter(e.target.value); setPage(1); }}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-202 outline-none"
          />
        </div>
      </div>

      {/* Grid Table */}
      <div className="hidden md:block bg-slate-950/40 border border-slate-900 rounded-xl overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider bg-slate-950">
              <th scope="col" className="p-4">Timestamp</th>
              <th scope="col" className="p-4">Action</th>
              <th scope="col" className="p-4">Entity Type + ID</th>
              <th scope="col" className="p-4">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center p-8 text-slate-500">No logs found.</td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l._id} className="hover:bg-slate-900/10 text-slate-350 transition">
                  <td className="p-4 font-mono text-[10px] text-slate-400">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="p-4 font-bold text-white uppercase text-[10px] tracking-wide">
                    {l.action}
                  </td>
                  <td className="p-4 text-slate-300">
                    <span className="font-semibold">{l.entityType}</span>
                    <span className="text-[10px] text-slate-550 ml-2 font-mono">{l.entityId}</span>
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-500">
                    {l.ipAddress || "127.0.0.1"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stack view */}
      <div className="block md:hidden space-y-3">
        {logs.map((l) => (
          <div key={l._id} className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">{l.action}</span>
              <span className="text-[9px] text-slate-500 font-mono">{new Date(l.timestamp).toLocaleDateString()}</span>
            </div>
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>{l.entityType} ID: {l.entityId?.slice(-6)}</span>
              <span>IP: {l.ipAddress || "127.0.0.1"}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination controls */}
      {pages > 1 && (
        <div className="flex justify-between items-center pt-2">
          <p className="text-[10px] text-slate-500 font-bold">Showing page {page} of {pages}</p>
          <div className="flex space-x-2">
            <Button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="bg-slate-950 border border-slate-850 p-2 text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              disabled={page === pages}
              onClick={() => setPage(page + 1)}
              className="bg-slate-950 border border-slate-850 p-2 text-slate-400 hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
export default AuditLogTable;
