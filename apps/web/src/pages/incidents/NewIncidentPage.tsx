import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PageHeader } from "../../components/common/PageHeader.js";
import { EvidenceUploader } from "../../components/incidents/EvidenceUploader.js";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";

const incidentSchema = z.object({
  type: z.string().min(2, "Incident Type is required"),
  zoneId: z.string().min(1, "Zone selection is required"),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  description: z.string().min(10, "Description must be at least 10 characters long"),
  witnessWorkers: z.array(z.string()).optional()
});

type IncidentFormValues = z.infer<typeof incidentSchema>;

export function NewIncidentPage() {
  const [loading, setLoading] = useState(false);
  const [zones, setZones] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      severity: "LOW",
      witnessWorkers: []
    }
  });

  const selectedWitnesses = watch("witnessWorkers") || [];

  useEffect(() => {
    // Load Zones
    api.get("/zones").then((res) => {
      if (res.data?.success) setZones(res.data.data);
    }).catch(() => {});

    // Load Workers
    api.get("/workers").then((res) => {
      if (res.data?.success) setWorkers(res.data.data.workers || res.data.data);
    }).catch(() => {});
  }, []);

  const handleToggleWitness = (workerId: string) => {
    const isAlreadySelected = selectedWitnesses.includes(workerId);
    const updated = isAlreadySelected 
      ? selectedWitnesses.filter(id => id !== workerId)
      : [...selectedWitnesses, workerId];
    setValue("witnessWorkers", updated);
  };

  const onSubmit = async (values: IncidentFormValues) => {
    setLoading(true);
    try {
      // 1. Upload evidence files if any
      const evidenceUrls: string[] = [];
      for (const file of uploadedFiles) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "incidents");
        const uploadRes = await api.post("/uploads", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (uploadRes.data?.success) {
          evidenceUrls.push(uploadRes.data.data.url);
        }
      }

      // 2. Submit Incident report
      const payload = {
        ...values,
        evidenceFiles: evidenceUrls
      };

      const res = await api.post("/incidents", payload);
      if (res.data?.success) {
        toast.success("Incident reported successfully!");
        navigate(`/app/incidents/${res.data.data._id}`);
      }
    } catch (e: any) {
      toast.error("Failed to create incident report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      <PageHeader title="Report New Incident" subtitle="File a new workplace safety incident or regulation infraction" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Incident Type / Category</label>
            <input 
              type="text" 
              {...register("type")}
              placeholder="e.g. Confined Space Violation"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
            />
            {errors.type && <p className="text-rose-450 text-[10px] mt-1 font-bold">{errors.type.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Zone Location</label>
            <select 
              {...register("zoneId")}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="">Select factory zone...</option>
              {zones.map((z) => <option key={z._id} value={z._id}>{z.name}</option>)}
            </select>
            {errors.zoneId && <p className="text-rose-450 text-[10px] mt-1 font-bold">{errors.zoneId.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Severity Level</label>
          <div className="flex space-x-2">
            {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setValue("severity", sev as any)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition border ${
                  watch("severity") === sev 
                    ? "bg-indigo-650 text-white border-indigo-500" 
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Narrative / Description</label>
          <textarea 
            rows={4}
            {...register("description")}
            placeholder="Explain what occurred, who was involved, and initial risk assessment details..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
          />
          {errors.description && <p className="text-rose-450 text-[10px] mt-1 font-bold">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Evidence Files / Media</label>
          <EvidenceUploader onFilesSelected={setUploadedFiles} />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Witness Personnel Multi-Select</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto border border-slate-850 p-3 rounded-xl bg-slate-950">
            {workers.map((w) => {
              const isSelected = selectedWitnesses.includes(w._id);
              return (
                <button
                  key={w._id}
                  type="button"
                  onClick={() => handleToggleWitness(w._id)}
                  className={`px-3 py-1.5 rounded-lg text-left text-xs font-semibold truncate transition ${
                    isSelected ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {w.name}
                </button>
              );
            })}
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 font-bold shadow-lg shadow-indigo-500/20">
          {loading ? "Submitting Incident Report..." : "Log Incident"}
        </Button>
      </form>
    </div>
  );
}
export default NewIncidentPage;
