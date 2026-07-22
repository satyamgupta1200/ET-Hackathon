import { useState } from "react";
import { PageHeader } from "../../components/common/PageHeader.js";
import { ChatWindow } from "../../components/chatbot/ChatWindow.js";
import { ChatInput } from "../../components/chatbot/ChatInput.js";
import { useChat } from "../../hooks/useChat.js";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export function ChatbotPage() {
  const { messages, sendMessage, clearChat, loading } = useChat();
  const [inputText, setInputText] = useState("");

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[500px] border border-slate-900 bg-slate-950/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-950/40">
        <PageHeader 
          title="Safety Copilot AI" 
          subtitle="Query regulatory standards and cross-reference active permits with telemetry risk indicators" 
        />
        <Button 
          variant="outline" 
          onClick={clearChat}
          className="bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
        >
          <RefreshCw className="h-4 w-4 mr-2" /> Reset Session
        </Button>
      </div>

      {/* Chat Window logs area */}
      <div className="flex-1 flex flex-col p-6 space-y-4 overflow-hidden">
        <ChatWindow messages={messages} loading={loading} />
        
        {/* Input box section */}
        <div className="pt-2">
          <ChatInput 
            value={inputText} 
            onChange={setInputText} 
            onSend={handleSend} 
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
export default ChatbotPage;
