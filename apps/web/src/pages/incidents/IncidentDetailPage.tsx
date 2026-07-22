import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader.js";
import { IncidentTimeline } from "../../components/incidents/IncidentTimeline.js";
import { IncidentStatusBadge } from "../../components/incidents/IncidentStatusBadge.js";
import { ExportMenu } from "../../components/incidents/ExportMenu.js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "../../store/authStore.js";
import { UserRole } from "shared-types";
import { ShieldAlert, Cpu, FileText, ArrowLeft, Send } from "lucide-react";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";

export function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const userRole = useAuthStore((state) => state.user?.role);
  
  const [incident, setIncident] = useState<any | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingRootCause, setLoadingRootCause] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [loadingComment, setLoadingComment] = useState(false);

  const loadIncidentDetails = async () => {
    try {
      const res = await api.get(`/incidents/${id}`);
      if (res.data?.success) {
        setIncident(res.data.data);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadIncidentDetails();
  }, [id]);

  const handleStatusUpdate = async (nextStatus: string) => {
    try {
      const res = await api.patch(`/incidents/${id}/status`, {
        status: nextStatus,
        note: `Incident status transitioned to ${nextStatus}.`
      });
      if (res.data?.success) {
        toast.success(`Status updated to ${nextStatus}`);
        loadIncidentDetails();
      }
    } catch (e) {
      toast.error("Failed to update status.");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setLoadingComment(true);
    try {
      const res = await api.post(`/incidents/${id}/comments`, { comment: newComment });
      if (res.data?.success) {
        toast.success("Comment added.");
        setNewComment("");
        loadIncidentDetails();
      }
    } catch (e) {
      toast.error("Failed to add comment.");
    } finally {
      setLoadingComment(false);
    }
  };

  const handleSummarize = async () => {
    setLoadingSummary(true);
    try {
      const res = await api.post(`/incidents/${id}/summarize`);
      if (res.data?.success) {
        toast.success("AI Summary generated successfully.");
        loadIncidentDetails();
      }
    } catch (e) {
      toast.error("AI summarization failed.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleRootCause = async () => {
    setLoadingRootCause(true);
    try {
      const res = await api.post(`/incidents/${id}/root-cause`);
      if (res.data?.success) {
        toast.success("Root Cause analysis generated successfully.");
        loadIncidentDetails();
      }
    } catch (e) {
      toast.error("Root Cause analysis failed.");
    } finally {
      setLoadingRootCause(false);
    }
  };

  if (!incident) {
    return <p className="text-center text-slate-500 text-xs py-12">Loading incident details...</p>;
  }

  const isSafetyOrAdmin = userRole === UserRole.ADMIN || userRole === UserRole.SAFETY_OFFICER;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center space-x-2 text-slate-450 hover:text-white transition">
        <ArrowLeft className="h-4 w-4" />
        <Link to="/app/incidents" className="text-xs font-bold uppercase tracking-wider">Back to Incidents</Link>
      </div>

      <PageHeader 
        title={incident.type} 
        subtitle={`Reported by ${incident.reportedBy?.name || "System"} on ${new Date(incident.createdAt).toLocaleDateString()}`}
        actionSlot={<ExportMenu incidentId={incident._id} />}
      />

      {/* Quick Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-4 bg-slate-900/40 border-slate-900 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase">Status</p>
            <div className="mt-1"><IncidentStatusBadge status={incident.status} /></div>
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-900 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase">Severity</p>
            <div className="mt-1">
              <Badge variant={incident.severity === "CRITICAL" ? "destructive" : "outline"} className="text-[10px] uppercase font-bold">
                {incident.severity}
              </Badge>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-900 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase">Factory Zone</p>
            <p className="text-xs text-slate-205 mt-1 font-bold">{incident.zoneId?.name || "Boiler Room"}</p>
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-900 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase">Assigned Officer</p>
            <p className="text-xs text-slate-205 mt-1 font-bold">{incident.assignedOfficer?.name || "Sarah Officer"}</p>
          </div>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Narrative */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
              <FileText className="h-4 w-4 mr-2 text-indigo-400" /> Description / Narrative
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-semibold">{incident.description}</p>
          </Card>

          {/* AI Assist Box */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
                <Cpu className="h-4 w-4 mr-2 text-indigo-400" /> Safety AI Agent Summarizer
              </h3>
              {isSafetyOrAdmin && (
                <Button size="sm" onClick={handleSummarize} disabled={loadingSummary} className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px]">
                  {loadingSummary ? "Summarizing..." : "Regenerate Summary"}
                </Button>
              )}
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
              {incident.aiSummary ? (
                <p className="text-xs text-indigo-200 leading-relaxed font-mono">{incident.aiSummary}</p>
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-500 text-xs italic mb-4">No AI summary generated for this report yet.</p>
                  {isSafetyOrAdmin && (
                    <Button onClick={handleSummarize} disabled={loadingSummary} className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold">
                      <Cpu className="h-4 w-4 mr-2" /> Generate AI Summary
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Root Cause Implication */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
                <ShieldAlert className="h-4 w-4 mr-2 text-indigo-400" /> Root Cause analysis & rules implications
              </h3>
              {isSafetyOrAdmin && (
                <Button size="sm" onClick={handleRootCause} disabled={loadingRootCause} className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px]">
                  {loadingRootCause ? "Analyzing..." : "Analyze Root Cause"}
                </Button>
              )}
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
              {incident.rootCauseAnalysis ? (
                <p className="text-xs text-slate-300 leading-relaxed font-mono">{incident.rootCauseAnalysis}</p>
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-500 text-xs italic mb-4">No root cause analysis generated yet.</p>
                  {isSafetyOrAdmin && (
                    <Button onClick={handleRootCause} disabled={loadingRootCause} className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold">
                      <ShieldAlert className="h-4 w-4 mr-2" /> Run Root Cause Analysis
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Evidence Gallery */}
          {incident.evidenceFiles && incident.evidenceFiles.length > 0 && (
            <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Evidence Files</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {incident.evidenceFiles.map((fileUrl: string, idx: number) => (
                  <a key={idx} href={fileUrl} target="_blank" rel="noreferrer" className="block relative group rounded-xl border border-slate-800 bg-slate-950 overflow-hidden h-24">
                    <img src={fileUrl} alt="Evidence" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </a>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Timeline Log Feed */}
        <div className="space-y-6">
          {/* Status Controls */}
          {isSafetyOrAdmin && (
            <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Administrative Controls</h3>
              <div className="flex flex-col space-y-2">
                {incident.status !== "INVESTIGATING" && (
                  <Button onClick={() => handleStatusUpdate("INVESTIGATING")} className="bg-amber-600 hover:bg-amber-700 text-white font-bold">
                    Mark Investigating
                  </Button>
                )}
                {incident.status !== "RESOLVED" && incident.status !== "CLOSED" && (
                  <Button onClick={() => handleStatusUpdate("RESOLVED")} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Mark Resolved
                  </Button>
                )}
                {incident.status !== "CLOSED" && (
                  <Button onClick={() => handleStatusUpdate("CLOSED")} className="bg-slate-950 border border-slate-850 hover:bg-slate-800 text-slate-250 font-bold">
                    Close Case File
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Timeline Feed Log */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Timeline / Action Log</h3>
            <IncidentTimeline timeline={incident.timeline} />

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="pt-4 border-t border-slate-800 flex space-x-2">
              <input 
                type="text" 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add timeline notes/logs..." 
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none"
              />
              <Button type="submit" disabled={loadingComment} className="bg-indigo-650 hover:bg-indigo-700 text-white p-2">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
export default IncidentDetailPage;
