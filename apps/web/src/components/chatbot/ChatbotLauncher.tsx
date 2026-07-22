import { useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, X, Bot, RefreshCw } from "lucide-react";
import { ChatWindow } from "./ChatWindow.js";
import { ChatInput } from "./ChatInput.js";
import { useChat } from "../../hooks/useChat.js";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export function ChatbotLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const { messages, sendMessage, clearChat, loading } = useChat();
  const [inputText, setInputText] = useState("");

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
  };

  return (
    <>
      {/* Shadcn Sheet drawer from the right */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent
          side="right"
          className="w-[400px] sm:max-w-[420px] p-0 flex flex-col bg-slate-950 border-slate-800"
        >
          {/* Header */}
          <SheetHeader className="p-4 border-b border-slate-800/60 bg-slate-900/60 space-y-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-500/20">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <SheetTitle className="text-xs font-bold text-white uppercase tracking-wider">
                    Safety Copilot
                  </SheetTitle>
                  <SheetDescription className="text-[9px] text-slate-500 mt-0">
                    Compliance AI Assistant
                  </SheetDescription>
                </div>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={clearChat}
                className="text-slate-500 hover:text-white p-1.5 h-auto"
                title="Clear chat history"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </SheetHeader>

          {/* Chat Body */}
          <div className="flex-1 flex flex-col p-4 space-y-4 overflow-hidden bg-slate-950/40">
            <ChatWindow messages={messages} loading={loading} />

            <div className="pt-2">
              <ChatInput
                value={inputText}
                onChange={setInputText}
                onSend={handleSend}
                disabled={loading}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Fixed bottom-right floating launcher button */}
      <div className="fixed bottom-6 right-6 z-50 font-sans">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-xl shadow-indigo-500/25 border border-indigo-500/50 transition-colors"
          aria-label="Open Safety Copilot chat"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageSquare className="h-6 w-6" />
          )}
        </motion.button>
      </div>
    </>
  );
}
export default ChatbotLauncher;
