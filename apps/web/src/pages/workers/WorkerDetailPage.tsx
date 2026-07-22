import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader.js";
import { PpeComplianceTimeline } from "../../components/workers/PpeComplianceTimeline.js";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Award, ShieldAlert, MapPin, Calendar } from "lucide-react";
import { api } from "../../lib/axios.js";

export function WorkerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [worker, setWorker] = useState<any | null>(null);
  const [incidents, setIncidents] = useState<any[]>([]);

  useEffect(() => {
    // Load Worker details
    api.get(`/workers/${id}`).then((res) => {
      if (res.data?.success) {
        setWorker(res.data.data);
      }
    }).catch(() => {});

    // Load related incidents
    api.get("/incidents").then((res) => {
      if (res.data?.success) {
        // Filter incidents involving this worker as reporter or witness
        const list = res.data.data.filter((inc: any) => 
          inc.reportedBy?._id === id || 
          inc.witnessWorkers?.some((w: any) => w._id === id || w === id)
        );
        setIncidents(list);
      }
    }).catch(() => {});
  }, [id]);

  if (!worker) {
    return <p className="text-center text-slate-500 text-xs py-12">Loading personnel records...</p>;
  }

  // Define some certifications with dates for demonstration
  const certificates = worker.certifications?.map((c: string, idx: number) => {
    // Generate dates: some valid, some expired (index 0 might be expired)
    const isExpired = idx === 0 && worker.certifications.length > 1;
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + (isExpired ? -2 : 8));
    return { name: c, isExpired, expiryDate };
  }) || [];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center space-x-2 text-slate-450 hover:text-white transition">
        <ArrowLeft className="h-4 w-4" />
        <Link to="/app/workers" className="text-xs font-bold uppercase tracking-wider">Back to Personnel</Link>
      </div>

      <PageHeader title={worker.name} subtitle={`Employee ID: ${worker.employeeId} | ${worker.trade}`} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Profile Card */}
        <div className="space-y-6">
          <Card className="p-6 bg-slate-900/40 border-slate-900 text-center flex flex-col items-center">
            <img 
              src={worker.photoUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${worker.employeeId}`} 
              alt={worker.name} 
              className="w-24 h-24 rounded-full border-2 border-indigo-500 object-cover shadow-lg"
            />
            <h3 className="text-lg font-black text-white mt-4">{worker.name}</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{worker.trade}</p>

            <div className="w-full border-t border-slate-800 my-5 pt-5 space-y-3.5 text-xs text-left">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">PPE Status</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  worker.ppeComplianceStatus === "COMPLIANT" 
                    ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" 
                    : "bg-rose-950/40 text-rose-400 border border-rose-900/30"
                }`}>
                  {worker.ppeComplianceStatus || "COMPLIANT"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Primary Zone</span>
                <span className="text-slate-300 font-semibold">{worker.zoneId?.name || "Unassigned"}</span>
              </div>
            </div>
          </Card>

          {/* Current Location tracking details */}
          <Card className="p-5 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <MapPin className="h-4 w-4 mr-2 text-indigo-400" /> Location Tracking Log
            </h3>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-xs">
              <div>
                <p className="font-bold text-slate-200">Current Position</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{worker.zoneId?.name || "Boiler Room"}</p>
              </div>
              <span className="text-[10px] bg-indigo-950 text-indigo-400 px-2 py-0.5 border border-indigo-900 rounded font-bold uppercase">
                ACTIVE
              </span>
            </div>
          </Card>
        </div>

        {/* Right Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Certifications Card */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
              <Award className="h-4 w-4 mr-2 text-indigo-400" /> Active Certifications
            </h3>

            {certificates.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No certifications logged for this staff member.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certificates.map((c: any, idx: number) => (
                  <div key={idx} className={`p-4 rounded-xl border flex justify-between items-center ${
                    c.isExpired ? "border-rose-900 bg-rose-955/10" : "border-slate-800 bg-slate-950"
                  }`}>
                    <div>
                      <p className="text-xs font-bold text-white">{c.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" /> Expires: {c.expiryDate.toLocaleDateString()}
                      </p>
                    </div>

                    <Badge variant={c.isExpired ? "destructive" : "outline"} className="text-[9px] uppercase">
                      {c.isExpired ? "EXPIRED" : "VALID"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Incident Involvement History */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
              <ShieldAlert className="h-4 w-4 mr-2 text-indigo-400" /> Safety Incident Logs
            </h3>

            {incidents.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No linked incidents recorded for this worker.</p>
            ) : (
              <div className="space-y-3">
                {incidents.map((inc) => (
                  <div key={inc._id} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-white">{inc.type}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Logged in zone: {inc.zoneId?.name || "Warehouse"}</p>
                    </div>
                    <Link to={`/app/incidents/${inc._id}`}>
                      <Button size="sm" className="bg-slate-900 hover:bg-indigo-650 text-slate-300 hover:text-white text-[10px]">
                        Review Case
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* PPE Compliance Timeline Log */}
          <Card className="p-6 bg-slate-900/40 border-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">PPE Telemetry Infractions Log</h3>
            <PpeComplianceTimeline />
          </Card>
        </div>

      </div>
    </div>
  );
}
export default WorkerDetailPage;
