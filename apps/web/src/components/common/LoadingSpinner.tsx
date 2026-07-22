import { Loader2 } from "lucide-react";

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mb-2" />
      <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Loading plant metrics...</span>
    </div>
  );
}
