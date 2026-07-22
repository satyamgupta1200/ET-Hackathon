import { KeyboardEvent, ChangeEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSend: () => void;
  disabled?: boolean;
}

export function ChatInput({ value, onChange, onSend, disabled }: ChatInputProps) {
  
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const chips = [
    "Summarize today's incidents",
    "What's the PPE rule for confined spaces?",
    "Show current risk for BoilerRoom",
    "What permits are expiring today?"
  ];

  return (
    <div className="space-y-4">
      {/* Suggested Prompt Chips */}
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onChange(chip)}
            className="text-[10px] bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-white px-2.5 py-1 rounded-lg transition-colors font-bold uppercase"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Form Textarea */}
      <div className="flex items-end space-x-3 bg-slate-950 border border-slate-850 p-2.5 rounded-2xl focus-within:border-indigo-500 transition-colors">
        <textarea
          rows={2}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Ask Safety Copilot about compliance regulations or real-time zone risk..."
          className="flex-1 bg-transparent border-none text-slate-205 text-xs outline-none resize-none placeholder-slate-500"
        />
        <Button 
          type="button" 
          disabled={disabled || !value.trim()}
          onClick={onSend}
          className="bg-indigo-650 hover:bg-indigo-755 text-white p-2.5 rounded-xl h-10 w-10 flex items-center justify-center shadow-lg shadow-indigo-500/10"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
export default ChatInput;
