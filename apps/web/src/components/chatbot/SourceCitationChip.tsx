import { useState } from "react";
import { BookOpen } from "lucide-react";

interface SourceCitationChipProps {
  sourceName: string;
}

export function SourceCitationChip({ sourceName }: SourceCitationChipProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block mt-2 mr-2">
      <button
        onClick={() => setShowTooltip(!showTooltip)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-900/40 text-[9px] font-bold text-indigo-400 cursor-pointer transition-colors"
      >
        <BookOpen className="h-3 w-3" />
        <span>{sourceName}</span>
      </button>

      {showTooltip && (
        <div className="absolute bottom-full left-0 mb-1.5 w-60 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 p-2.5 rounded-lg shadow-xl z-20 pointer-events-none animate-fade-in font-sans leading-normal">
          <p className="font-bold text-white mb-1">OSHA Reference Doc:</p>
          <p className="italic">&ldquo;Standard regulatory guidelines matching the detected zone classification parameters.&rdquo;</p>
        </div>
      )}
    </div>
  );
}
export default SourceCitationChip;
