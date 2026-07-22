import { useState } from "react";
import { api } from "../lib/axios.js";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  timestamp?: string;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;

    // Append user message immediately
    const userMsg: ChatMessage = { role: "user", content: messageText, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.post("/chat/message", {
        sessionId,
        message: messageText
      });

      if (res.data?.success) {
        const { sessionId: newSessionId, reply, sources } = res.data.data;
        if (!sessionId) {
          setSessionId(newSessionId);
        }

        // Simulating the streaming-style incremental text rendering (demo feature)
        // Render characters incrementally
        const assistantMsgPlaceholder: ChatMessage = { role: "assistant", content: "", sources, timestamp: new Date().toISOString() };
        setMessages((prev) => [...prev, assistantMsgPlaceholder]);

        let currentText = "";
        let charIndex = 0;
        const interval = setInterval(() => {
          if (charIndex < reply.length) {
            currentText += reply[charIndex];
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                content: currentText
              };
              return updated;
            });
            charIndex += 4; // Faster incremental write (4 chars at a time)
          } else {
            clearInterval(interval);
            // Ensure full final text is saved
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                content: reply
              };
              return updated;
            });
          }
        }, 15);

      }
    } catch (e) {
      const errorMsg: ChatMessage = { 
        role: "assistant", 
        content: "Error: Failed to fetch response. Please check backend connection.",
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const loadSessionHistory = async (id: string) => {
    try {
      const res = await api.get(`/chat/sessions/${id}`);
      if (res.data?.success) {
        setSessionId(id);
        setMessages(res.data.data.messages || []);
      }
    } catch (e) {}
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  return {
    messages,
    sendMessage,
    loadSessionHistory,
    clearChat,
    loading
  };
}
export default useChat;
