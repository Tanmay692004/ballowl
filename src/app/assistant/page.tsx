"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Message = {
  id: string;
  role: "user" | "model";
  content: string;
  sourcesUsed?: string[];
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      role: "model",
      content: "Hello. I'm Ball Owl. I'm connected to your Tasks, Calendar, Preferences, and GitHub. How can I help you today?",
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Send history + new message to backend
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })) 
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.response || "Sorry, I couldn't process that.",
        sourcesUsed: data.sourcesUsed,
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: "I encountered an error trying to process your request.",
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "tasks": return "✓ Tasks";
      case "calendar": return "📅 Calendar";
      case "github": return "🐙 GitHub";
      case "preferences": return "⚙️ Preferences";
      default: return `🔍 ${source}`;
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#07111f] text-white">
      {/* Background gradients */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.08),transparent_40%),radial-gradient(circle_at_80%_10%,rgba(96,165,250,0.05),transparent_24%),linear-gradient(to_bottom,rgba(7,17,31,0.98),rgba(4,9,18,1))]" />
      
      {/* Header */}
      <header className="relative z-10 flex h-20 items-center justify-between border-b border-white/5 bg-[#07111f]/60 px-6 backdrop-blur-md">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Ball Owl</p>
          <h1 className="text-lg font-medium tracking-wide text-slate-50">Assistant</h1>
        </div>
        <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200 backdrop-blur-sm">
          Coral Active
        </div>
      </header>

      {/* Chat Area */}
      <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          <div className="mx-auto max-w-4xl space-y-8 pb-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={\`flex \${msg.role === "user" ? "justify-end" : "justify-start"}\`}
                >
                  <div 
                    className={\`max-w-[85%] rounded-3xl p-5 shadow-lg backdrop-blur-md sm:max-w-[75%] \${
                      msg.role === "user" 
                        ? "border border-cyan-500/20 bg-cyan-950/30 text-cyan-50" 
                        : "border border-white/10 bg-white/[0.03] text-slate-200"
                    }\`}
                  >
                    <div className="leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                    
                    {/* Source Chips */}
                    {msg.role === "model" && msg.sourcesUsed && msg.sourcesUsed.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-white/5">
                        {msg.sourcesUsed.map(src => (
                          <span 
                            key={src} 
                            className="inline-flex items-center rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-slate-400"
                          >
                            {getSourceIcon(src)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="max-w-[85%] rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-lg backdrop-blur-md">
                    <div className="flex space-x-2">
                      <div className="h-2 w-2 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.3s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.15s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-slate-500"></div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-white/5 bg-[#07111f]/80 p-4 backdrop-blur-xl sm:p-6 lg:p-8">
          <div className="mx-auto max-w-4xl">
            <form onSubmit={handleSubmit} className="relative flex items-end gap-3">
              <div className="relative flex-1 rounded-3xl border border-white/10 bg-white/[0.02] transition-colors focus-within:border-cyan-500/50 focus-within:bg-white/[0.04]">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder="Ask about your tasks, schedule, or GitHub..."
                  className="w-full resize-none bg-transparent py-4 pl-6 pr-12 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 sm:text-base custom-scrollbar max-h-32"
                  rows={Math.min(4, input.split('\\n').length || 1)}
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 transition-all hover:bg-cyan-500/30 disabled:opacity-50 disabled:hover:bg-cyan-500/20"
              >
                <svg className="h-5 w-5 -rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
            <div className="mt-3 text-center text-[10px] text-slate-500">
              Responses are generated by AI and may be inaccurate.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
