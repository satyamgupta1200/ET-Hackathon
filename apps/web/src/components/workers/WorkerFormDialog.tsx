import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { EvidenceUploader } from "../incidents/EvidenceUploader.js";

interface WorkerFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  worker?: any | null; // If editing
  onSuccess: () => void;
}

export function WorkerFormDialog({ isOpen, onClose, worker, onSuccess }: WorkerFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [trade, setTrade] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [certInput, setCertInput] = useState("");
  const [certs, setCerts] = useState<string[]>([]);
  const [photoFile, setPhotoFile] = useState<File[]>([]);
  const [zones, setZones] = useState<any[]>([]);

  useEffect(() => {
    api.get("/zones").then((res) => {
      if (res.data?.success) setZones(res.data.data.zones || res.data.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (worker) {
      setName(worker.name);
      setEmployeeId(worker.employeeId);
      setTrade(worker.trade);
      setZoneId(worker.zoneId?._id || worker.zoneId || "");
      setCerts(worker.certifications || []);
    } else {
      setName("");
      setEmployeeId("");
      setTrade("");
      setZoneId("");
      setCerts([]);
    }
  }, [worker, isOpen]);

  const handleAddCert = () => {
    const trimmed = certInput.trim();
    if (trimmed && !certs.includes(trimmed)) {
      setCerts([...certs, trimmed]);
      setCertInput("");
    }
  };

  const handleRemoveCert = (c: string) => {
    setCerts(certs.filter((item) => item !== c));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let photoUrl = worker?.photoUrl || "";

      // Upload profile image if added
      if (photoFile.length > 0) {
        const formData = new FormData();
        formData.append("file", photoFile[0]);
        formData.append("category", "avatars");
        const uploadRes = await api.post("/uploads", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (uploadRes.data?.success) {
          photoUrl = uploadRes.data.data.url;
        }
      }

      const payload = {
        name,
        employeeId,
        trade,
        zoneId,
        certifications: certs,
        photoUrl
      };

      if (worker) {
        await api.patch(`/workers/${worker._id}`, payload);
        toast.success("Worker updated successfully.");
      } else {
        await api.post("/workers", payload);
        toast.success("Worker added successfully.");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || "Failed to save worker.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-md font-black">{worker ? "Edit Staff Details" : "Enroll New Worker"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required
              placeholder="John Doe" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500" 
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Employee ID</label>
            <input 
              type="text" 
              value={employeeId} 
              onChange={(e) => setEmployeeId(e.target.value)} 
              required
              disabled={!!worker}
              placeholder="EMP-1025" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500 disabled:opacity-50" 
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Trade / Occupation</label>
            <input 
              type="text" 
              value={trade} 
              onChange={(e) => setTrade(e.target.value)} 
              required
              placeholder="Welder, Auditor..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500" 
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Zone Assignment</label>
            <select 
              value={zoneId} 
              onChange={(e) => setZoneId(e.target.value)} 
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="">Select zone...</option>
              {zones.map((z) => <option key={z._id} value={z._id}>{z.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Certifications</label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                value={certInput} 
                onChange={(e) => setCertInput(e.target.value)} 
                placeholder="OSHA 10, Hot Work..." 
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500" 
              />
              <Button type="button" onClick={handleAddCert} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-1.5">Add</Button>
            </div>
            
            {certs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {certs.map((c) => (
                  <span key={c} className="text-[10px] bg-slate-955 border border-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded flex items-center space-x-1">
                    <span>{c}</span>
                    <button type="button" onClick={() => handleRemoveCert(c)} className="text-slate-500 hover:text-white">&times;</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Photo Avatar</label>
            <EvidenceUploader onFilesSelected={setPhotoFile} maxFiles={1} allowedTypes={["image/png", "image/jpeg", "image/jpg"]} />
          </div>

          <Button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 font-bold shadow-lg shadow-indigo-500/20">
            {loading ? "Saving staff file..." : "Commit Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export default WorkerFormDialog;
