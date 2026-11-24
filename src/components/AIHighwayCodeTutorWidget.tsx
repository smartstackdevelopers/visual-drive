import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Send, X, Sparkles, AlertCircle, BookOpen, HelpCircle,
  Car, Shield, CheckCircle2, RotateCw, ChevronDown, Minimize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  disclaimer?: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  { label: "🛑 Stopping Distances", query: "What are the stopping distances at different speeds in dry vs wet weather?" },
  { label: "🔄 Roundabouts Rules", query: "Explain the Highway Code rules for indicating and lane positioning on roundabouts." },
  { label: "❓ Mock Theory Question", query: "Give me a mock theory test question", mode: "mock_quiz" },
  { label: "🚗 Show Me Tell Me", query: "What are the main DVSA show me tell me vehicle safety questions?" },
  { label: "🚶 Crossing Types", query: "What is the difference between Zebra, Pelican, and Puffin crossings?" },
];

export const AIHighwayCodeTutorWidget = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "ai",
      text: "Hello! I am your UK Highway Code & Theory AI Tutor. Ask me any question about UK road rules, test tips, road signs, or select a topic below to test your knowledge!",
      disclaimer: "VisualDrive AI Tutor provides theory guidance and is not a replacement for an Approved Driving Instructor (ADI).",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (queryText?: string, mode = "chat") => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput("");
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("ai-highway-code-tutor", {
        body: { query: textToSend, mode },
      });

      if (error) throw error;

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data?.answer || "I could not find an answer in the Highway Code. Please ask another question.",
        disclaimer: data?.disclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: "ai",
          text: "I am having trouble reaching the Highway Code database right now. Please try again in a moment.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[92vw] sm:w-[420px] h-[550px] bg-card border border-border shadow-2xl rounded-2xl flex flex-col overflow-hidden mb-3"
          >
            {/* Header */}
            <div className="p-3.5 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Brain className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    Highway Code AI Tutor <Badge className="bg-white/20 text-white text-[9px] hover:bg-white/30 border-0">DVSA Safe</Badge>
                  </h3>
                  <p className="text-[11px] text-white/80">UK Theory & Driving Assistant</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 rounded-full text-white/80 hover:text-white hover:bg-white/20"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Quick Prompts Bar */}
            <div className="p-2 border-b border-border/50 bg-secondary/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  disabled={loading}
                  onClick={() => handleSend(prompt.query, prompt.mode)}
                  className="whitespace-nowrap px-2.5 py-1 text-[11px] font-medium bg-background border border-border rounded-lg text-foreground hover:bg-primary/5 hover:border-primary/30 transition-all flex-shrink-0"
                >
                  {prompt.label}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-secondary/10">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-xs"
                        : "bg-background border border-border/60 text-foreground rounded-bl-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.disclaimer && (
                      <div className="mt-2 pt-2 border-t border-border/40 text-[10px] text-muted-foreground flex items-center gap-1">
                        <Shield className="h-3 w-3 text-primary flex-shrink-0" />
                        <span>{msg.disclaimer}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 p-3 bg-background border border-border/50 rounded-2xl max-w-[70%]">
                  <div className="animate-spin h-3.5 w-3.5 border-2 border-primary border-t-transparent rounded-full" />
                  <span className="text-xs text-muted-foreground">Consulting Highway Code...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-2.5 border-t border-border bg-background flex items-center gap-2"
            >
              <Input
                placeholder="Ask about road signs, priority, speed limits…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="h-10 text-xs bg-secondary/50 rounded-xl border-border"
              />
              <Button type="submit" size="sm" disabled={loading || !input.trim()} className="h-10 w-10 p-0 rounded-xl">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-2xl flex items-center justify-center border-2 border-white/20 hover:bg-primary/90 transition-colors"
        >
          <div className="relative">
            <Brain className="h-7 w-7 text-white" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
        </motion.button>
      )}
    </div>
  );
};

export default AIHighwayCodeTutorWidget;
