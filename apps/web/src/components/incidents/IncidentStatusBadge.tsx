import { Badge } from "@/components/ui/badge";

interface IncidentStatusBadgeProps {
  status: string;
}

export function IncidentStatusBadge({ status }: IncidentStatusBadgeProps) {
  const norm = status.toUpperCase();

  let colorClass = "bg-slate-800 text-slate-400";
  if (norm === "OPEN") {
    colorClass = "bg-rose-950/20 text-rose-400 border-rose-900/30";
  } else if (norm === "INVESTIGATING" || norm === "IN_PROGRESS") {
    colorClass = "bg-amber-950/20 text-amber-400 border-amber-900/30";
  } else if (norm === "RESOLVED" || norm === "CLOSED") {
    colorClass = "bg-emerald-950/20 text-emerald-400 border-emerald-900/30";
  }

  return (
    <Badge className={`uppercase text-[9px] font-black border tracking-wider rounded-full px-2.5 py-0.5 ${colorClass}`}>
      {status}
    </Badge>
  );
}
export default IncidentStatusBadge;
