import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColorClass?: string;
}

export function KpiCard({ title, value, subtitle, icon: Icon, iconColorClass = "text-indigo-400" }: KpiCardProps) {
  return (
    <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm shadow-lg">
      <CardContent className="p-6 flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{title}</span>
          <div className="text-3xl font-black text-white">{value}</div>
          {subtitle && <p className="text-[11px] text-slate-400 font-medium">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-slate-950 border border-slate-850 ${iconColorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
      </CardContent>
    </Card>
  );
}
export default KpiCard;
