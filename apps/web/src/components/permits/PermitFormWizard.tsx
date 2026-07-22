import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";
import { EvidenceUploader } from "../incidents/EvidenceUploader.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PermitFormWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PermitFormWizard({ isOpen, onClose, onSuccess }: PermitFormWizardProps) {
  const [activeTab, setActiveTab] = useState("step1");
  const [zones, setZones] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State persisted in-memory
  const [type, setType] = useState("HOT_WORK");
  const [zoneId, setZoneId] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");
  const [checklist, setChecklist] = useState<{ item: string; checked: boolean }[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  useEffect(() => {
    api.get("/zones").then((res) => {
      if (res.data?.success) setZones(res.data.data.zones || res.data.data || []);
    }).catch(() => {});
  }, []);

  // Update dynamic checklist when type changes
  useEffect(() => {
    let items: string[] = [];
    if (type === "HOT_WORK") {
      items = ["Fire watch assigned", "Flammable materials cleared", "Fire extinguisher present", "Gas monitor calibrated"];
    } else if (type === "CONFINED_SPACE") {
      items = ["LOTO complete", "Gas monitoring test run", "Ventilation active", "Safety harness donned"];
    } else {
      items = ["Standard PPE compliance check", "Supervisor approval logged"];
    }
    setChecklist(items.map((item) => ({ item, checked: false })));
  }, [type]);

  const handleToggleChecklist = (idx: number) => {
    setChecklist((prev) => 
      prev.map((c, i) => i === idx ? { ...c, checked: !c.checked } : c)
    );
  };

  const handleSubmit = async () => {
    if (!zoneId || !validFrom || !validTo) {
      toast.error("Please complete all basic info in Step 1.");
      return;
    }
    if (new Date(validFrom) >= new Date(validTo)) {
      toast.error("Valid From must be earlier than Valid To.");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload attachments
      const docUrls: string[] = [];
      for (const file of uploadedFiles) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "permits");
        const uploadRes = await api.post("/uploads", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (uploadRes.data?.success) {
          docUrls.push(uploadRes.data.data.url);
        }
      }

      // 2. Create permit
      const payload = {
        type,
        zoneId,
        validFrom,
        validTo,
        checklist,
        attachments: docUrls
      };

      const res = await api.post("/permits", payload);
      if (res.data?.success) {
        const permitId = res.data.data._id;
        // 3. Submit permit for evaluation
        await api.post(`/permits/${permitId}/submit`);
        toast.success("Permit submitted successfully!");
        onSuccess();
        onClose();
        // Reset state
        setActiveTab("step1");
        setZoneId("");
        setValidFrom("");
        setValidTo("");
        setUploadedFiles([]);
      }
    } catch (e: any) {
      toast.error(e.response?.data?.error?.message || "Failed to submit permit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-md font-black">Request Work Authorization</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full pt-4">
          <TabsList className="bg-slate-950 border border-slate-900 grid grid-cols-4 p-1 h-auto mb-6">
            <TabsTrigger value="step1" className="text-[10px] py-1.5 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">1. Info</TabsTrigger>
            <TabsTrigger value="step2" className="text-[10px] py-1.5 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">2. Safety</TabsTrigger>
            <TabsTrigger value="step3" className="text-[10px] py-1.5 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">3. Docs</TabsTrigger>
            <TabsTrigger value="step4" className="text-[10px] py-1.5 font-bold data-[state=active]:bg-indigo-650 data-[state=active]:text-white">4. Review</TabsTrigger>
          </TabsList>

          {/* Step 1: Basic Info */}
          <TabsContent value="step1" className="space-y-4">
            <div>
              <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Permit Type</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)} 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
              >
                <option value="HOT_WORK">HOT WORK PERMIT</option>
                <option value="CONFINED_SPACE">CONFINED SPACE ENTRY</option>
                <option value="ELECTRICAL">HIGH VOLTAGE WORK</option>
                <option value="HEIGHTS">HEIGHTS COMPLIANCE PERMIT</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Location Zone</label>
              <select 
                value={zoneId} 
                onChange={(e) => setZoneId(e.target.value)} 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none"
              >
                <option value="">Select Zone...</option>
                {zones.map((z) => <option key={z._id} value={z._id}>{z.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Valid From</label>
                <input 
                  type="datetime-local" 
                  value={validFrom} 
                  onChange={(e) => setValidFrom(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none" 
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Valid To</label>
                <input 
                  type="datetime-local" 
                  value={validTo} 
                  onChange={(e) => setValidTo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-205 outline-none" 
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="button" onClick={() => setActiveTab("step2")} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2">
                Continue to Safety Checklist
              </Button>
            </div>
          </TabsContent>

          {/* Step 2: Safety Checklist */}
          <TabsContent value="step2" className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Safety Verification Checklist</h4>
            <div className="space-y-2">
              {checklist.map((item, idx) => (
                <label key={idx} className="flex items-center space-x-3 bg-slate-950 border border-slate-850 p-3 rounded-xl cursor-pointer hover:bg-slate-900/50 transition">
                  <input 
                    type="checkbox" 
                    checked={item.checked} 
                    onChange={() => handleToggleChecklist(idx)}
                    className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 focus:ring-offset-0" 
                  />
                  <span className="text-xs text-slate-200 font-semibold">{item.item}</span>
                </label>
              ))}
            </div>

            <div className="pt-4 flex justify-between">
              <Button type="button" onClick={() => setActiveTab("step1")} variant="ghost" className="text-slate-400 hover:text-white text-xs">Back</Button>
              <Button type="button" onClick={() => setActiveTab("step3")} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2">
                Continue to Attachments
              </Button>
            </div>
          </TabsContent>

          {/* Step 3: Attachments */}
          <TabsContent value="step3" className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Supporting Documents</h4>
            <EvidenceUploader onFilesSelected={setUploadedFiles} allowedTypes={["application/pdf", "image/png", "image/jpeg"]} />

            <div className="pt-4 flex justify-between">
              <Button type="button" onClick={() => setActiveTab("step2")} variant="ghost" className="text-slate-400 hover:text-white text-xs">Back</Button>
              <Button type="button" onClick={() => setActiveTab("step4")} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2">
                Review Request
              </Button>
            </div>
          </TabsContent>

          {/* Step 4: Review & Submit */}
          <TabsContent value="step4" className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Permit Request Summary</h4>
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-3 text-xs">
              <p className="text-slate-400">Type: <strong className="text-white">{type}</strong></p>
              <p className="text-slate-400">Zone Location: <strong className="text-white">
                {zones.find((z) => z._id === zoneId)?.name || "Unassigned"}
              </strong></p>
              <p className="text-slate-400">Validity: <strong className="text-white">{new Date(validFrom).toLocaleString()} - {new Date(validTo).toLocaleString()}</strong></p>
              <p className="text-slate-400">Checked checklist items: <strong className="text-white">
                {checklist.filter((c) => c.checked).length} of {checklist.length}
              </strong></p>
              <p className="text-slate-400">Documents attached: <strong className="text-white">{uploadedFiles.length}</strong></p>
            </div>

            <div className="pt-4 flex justify-between">
              <Button type="button" onClick={() => setActiveTab("step3")} variant="ghost" className="text-slate-400 hover:text-white text-xs">Back</Button>
              <Button type="button" onClick={handleSubmit} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 shadow-lg shadow-indigo-500/20">
                {loading ? "Submitting request..." : "Submit Authorization Permit"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
export default PermitFormWizard;
