import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "@/components/ui/card";

interface KpiItem {
  title: string;
  value: string | number;
  changePercent: number;
  isPositiveBad?: boolean; // If positive change is unsafe (like more violations)
  subtitle: string;
}

interface KpiComparisonRowProps {
  items: KpiItem[];
}

export function KpiComparisonRow({ items }: KpiComparisonRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, idx) => {
        const isNeutral = item.changePercent === 0;
        const isUp = item.changePercent > 0;
        
        // Determine color of status arrow
        let colorClass = "text-slate-400";
        if (!isNeutral) {
          const isGoodChange = (isUp && !item.isPositiveBad) || (!isUp && item.isPositiveBad);
          colorClass = isGoodChange ? "text-emerald-400 bg-emerald-950/20 border-emerald-900/30" : "text-rose-400 bg-rose-950/20 border-rose-900/30";
        }

        return (
          <Card key={idx} className="p-5 bg-slate-900/40 border-slate-900 flex flex-col justify-between shadow-lg relative overflow-hidden group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{item.title}</p>
                <h3 className="text-2xl font-black text-white mt-1.5">{item.value}</h3>
              </div>

              {!isNeutral && (
                <div className={`flex items-center space-x-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${colorClass}`}>
                  {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  <span>{Math.abs(item.changePercent)}%</span>
                </div>
              )}
            </div>

            <p className="text-slate-500 text-[10px] mt-4 font-semibold">{item.subtitle}</p>
          </Card>
        );
      })}
    </div>
  );
}
export default KpiComparisonRow;
