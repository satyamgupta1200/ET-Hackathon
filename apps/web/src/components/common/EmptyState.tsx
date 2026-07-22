import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/30 border border-slate-800/80 rounded-2xl">
      <div className="p-4 rounded-full bg-slate-900 border border-slate-800 text-slate-500 mb-4">
        <Icon className="h-10 w-10 animate-pulse" />
      </div>
      <p className="text-slate-400 text-sm max-w-sm mb-6">{message}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
