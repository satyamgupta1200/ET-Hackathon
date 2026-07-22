import { useState } from "react";
import { Download, FileDown, FileSpreadsheet, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "../../lib/axios.js";
import { toast } from "sonner";

interface ExportMenuProps {
  incidentId: string;
}

export function ExportMenu({ incidentId }: ExportMenuProps) {
  const [loading, setLoading] = useState(false);

  const handleExport = async (format: "pdf" | "excel") => {
    setLoading(true);
    try {
      const response = await api.get(`/reports/incident/${incidentId}/export?format=${format === "excel" ? "xlsx" : "pdf"}`, {
        responseType: "blob",
      });
      
      const blob = new Blob([response.data], {
        type: format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `incident-${incidentId}.${format === "pdf" ? "pdf" : "xlsx"}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      toast.error("Failed to export report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="bg-slate-900 border-slate-800 text-slate-300 hover:text-white" disabled={loading}>
          <Download className="h-4 w-4 mr-2" /> 
          {loading ? "Exporting..." : "Export Report"}
          <ChevronDown className="h-3.5 w-3.5 ml-2 text-slate-500" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-slate-900 border-slate-800 text-slate-200">
        <DropdownMenuItem onClick={() => handleExport("pdf")} className="hover:bg-slate-800 cursor-pointer">
          <FileDown className="h-4 w-4 mr-2 text-rose-400" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("excel")} className="hover:bg-slate-800 cursor-pointer">
          <FileSpreadsheet className="h-4 w-4 mr-2 text-emerald-400" />
          Export as Excel (XLSX)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
export default ExportMenu;
