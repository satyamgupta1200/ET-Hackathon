import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble.js";
import { ChatMessage } from "../../hooks/useChat.js";
import { Bot, Activity } from "lucide-react";

interface ChatWindowProps {
  messages: ChatMessage[];
  loading: boolean;
}

export function ChatWindow({ messages, loading }: ChatWindowProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [messages, loading]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-950/20 rounded-2xl border border-slate-900 min-h-[300px] max-h-[60vh]"
    >
      {messages.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-full text-center py-20 space-y-3">
          <Bot className="h-8 w-8 text-indigo-400 animate-bounce" />
          <p className="text-slate-205 font-bold text-xs">Awaiting query...</p>
          <p className="text-[10px] text-slate-500 max-w-sm">Ask about OSHA workplace standards, chemical hazards safety codes, or live telemetry risks.</p>
        </div>
      ) : (
        messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))
      )}

      {loading && (
        <div className="flex items-center space-x-2 pl-4 text-slate-500 text-[10px] font-bold">
          <Activity className="h-3 w-3 text-indigo-400 animate-spin" />
          <span>Safety Copilot is composing response...</span>
        </div>
      )}
    </div>
  );
}
export default ChatWindow;
