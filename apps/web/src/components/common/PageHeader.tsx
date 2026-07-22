import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionSlot?: ReactNode;
}

export function PageHeader({ title, subtitle, actionSlot }: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-800 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {actionSlot && <div className="flex items-center space-x-3">{actionSlot}</div>}
    </div>
  );
}
