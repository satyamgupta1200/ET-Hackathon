import { motion } from "framer-motion";
import { SourceCitationChip } from "./SourceCitationChip.js";
import { MessageSquare, Bot } from "lucide-react";

interface MessageBubbleProps {
  message: {
    role: "user" | "assistant";
    content: string;
    sources?: string[];
  };
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex items-start space-x-3.5 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse space-x-reverse" : "mr-auto"}`}
    >
      {/* Icon Badge */}
      <div className={`p-2 rounded-full border flex-shrink-0 ${
        isUser 
          ? "bg-indigo-950 text-indigo-400 border-indigo-900" 
          : "bg-slate-900 text-slate-400 border-slate-800"
      }`}>
        {isUser ? <MessageSquare className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Bubble Container */}
      <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
        isUser
          ? "bg-indigo-600 text-white border-indigo-500 rounded-tr-none shadow-lg shadow-indigo-500/10"
          : "bg-slate-900/60 text-slate-200 border-slate-900 rounded-tl-none"
      }`}>
        <p className="whitespace-pre-line font-medium">{message.content}</p>

        {/* Citations List */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="border-t border-slate-850 mt-3 pt-2">
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">Sources Cited</p>
            <div className="flex flex-wrap">
              {message.sources.map((s, idx) => (
                <SourceCitationChip key={idx} sourceName={s} />
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
export default MessageBubble;
