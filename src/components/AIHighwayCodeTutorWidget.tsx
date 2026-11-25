import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Brain, Send, X, Sparkles, BookOpen,
  Car, Shield, CheckCircle2, RotateCw, ChevronRight, Check, AlertCircle,
  HelpCircle, Trash2, ExternalLink, Trophy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { resolveHighwayCodeQuery, QuizQuestion } from "@/services/aiTutorService";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  disclaimer?: string;
  timestamp: string;
  isQuiz?: boolean;
  quiz?: QuizQuestion;
  selectedOptionIndex?: number;
  isAnswered?: boolean;
  followUps?: string[];
}

const QUICK_PROMPTS = [
  { label: "🛑 Stopping Distances", query: "stopping distances" },
  { label: "🔄 Roundabouts Rules", query: "roundabouts rules" },
  { label: "❓ Mock Theory Quiz", query: "Give me a mock theory test question", mode: "mock_quiz" },
  { label: "🚗 Show Me Tell Me", query: "show me tell me vehicle safety" },
  { label: "🚶 Pedestrian Crossings", query: "pedestrian crossings differences" },
  { label: "⚡ Speed Limits", query: "national speed limits uk" },
  { label: "🛣️ Motorway Red X", query: "motorway rules red x" },
];

export const AIHighwayCodeTutorWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "ai",
      text: "Hello! I am your official UK Highway Code & Theory AI Tutor. 🇬🇧🚗\n\nAsk me any question about UK road rules, speed limits, road signs, or tap one of the quick topics below to test your driving knowledge!",
      disclaimer: "VisualDrive AI Tutor provides theory guidance and is not a replacement for an Approved Driving Instructor (ADI).",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      followUps: ["🛑 Stopping Distances", "🔄 Roundabouts Rules", "❓ Mock Theory Quiz", "🚗 Show Me Tell Me"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      setHasOpenedBefore(true);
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

    // Instant High-Fidelity Query Resolution (50ms)
    setTimeout(() => {
      const result = resolveHighwayCodeQuery(textToSend, mode);

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: result.answer,
        disclaimer: result.disclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isQuiz: result.isQuiz,
        quiz: result.quiz,
        followUps: result.followUps,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setLoading(false);
    }, 150);
  };

  const handleOptionSelect = (messageId: string, optionIndex: number, quiz: QuizQuestion) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, selectedOptionIndex: optionIndex, isAnswered: true } : m
      )
    );

    const isCorrect = optionIndex === quiz.correctIndex;
    setQuizScore((prev) => ({
      correct: isCorrect ? prev.correct + 1 : prev.correct,
      total: prev.total + 1,
    }));

    // Follow-up answer explanation from AI
    setTimeout(() => {
      const explanationMsg: Message = {
        id: `ai-exp-${Date.now()}`,
        sender: "ai",
        text: isCorrect
          ? `🎉 **Spot On! Correct Answer:** ${String.fromCharCode(65 + optionIndex)}) ${quiz.options[optionIndex]}\n\n${quiz.explanation}\n\n*Your Score: ${quizScore.correct + 1}/${quizScore.total + 1} ⭐*`
          : `❌ **Not quite! The correct answer is:** ${String.fromCharCode(65 + quiz.correctIndex)}) ${quiz.options[quiz.correctIndex]}\n\n${quiz.explanation}\n\n*Keep practicing! Your Score: ${quizScore.correct}/${quizScore.total + 1}*`,
        disclaimer: "DVSA Theory Test Pass Standard: 43/50 (86%)",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        followUps: ["Next Question ➡️", "🛑 Stopping Distances", "🔄 Roundabouts Rules"],
      };
      setMessages((prev) => [...prev, explanationMsg]);
    }, 300);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "initial-reset",
        sender: "ai",
        text: "Chat cleared! Ask me anything about UK driving rules or choose a topic below to start revision.",
        disclaimer: "VisualDrive AI Tutor provides theory guidance.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        followUps: ["🛑 Stopping Distances", "🔄 Roundabouts Rules", "❓ Mock Theory Quiz", "🚗 Show Me Tell Me"],
      },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[92vw] sm:w-[440px] h-[580px] bg-card/95 backdrop-blur-xl border border-primary/25 shadow-2xl rounded-3xl flex flex-col overflow-hidden mb-3"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-primary via-emerald-600 to-accent text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm border border-white/30 shadow-xs">
                  <Brain className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold flex items-center gap-1.5 leading-tight">
                    Highway Code AI Tutor
                    <Badge className="bg-white/20 hover:bg-white/30 text-white font-mono text-[9px] px-1.5 py-0 border-0">
                      DVSA 2026
                    </Badge>
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-[11px] text-white/90 font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" /> Online
                    </span>
                    {quizScore.total > 0 && (
                      <span className="text-[10px] bg-black/20 px-1.5 py-0.2 rounded-full font-mono text-emerald-200">
                        Score: {quizScore.correct}/{quizScore.total}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearChat}
                  title="Clear conversation"
                  className="h-8 w-8 p-0 rounded-full text-white/80 hover:text-white hover:bg-white/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-full text-white/80 hover:text-white hover:bg-white/20"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick Prompts Bar */}
            <div className="p-2 border-b border-border/60 bg-secondary/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  disabled={loading}
                  onClick={() => handleSend(prompt.query, prompt.mode)}
                  className="whitespace-nowrap px-3 py-1.5 text-xs font-semibold bg-background border border-primary/20 rounded-xl text-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/40 transition-all flex-shrink-0 shadow-2xs"
                >
                  {prompt.label}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-secondary/10 text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-xs font-medium"
                        : "bg-background border border-border/70 text-foreground rounded-bl-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Interactive Multiple Choice Options if this message is a Quiz Question */}
                    {msg.isQuiz && msg.quiz && (
                      <div className="mt-3.5 space-y-2 pt-2 border-t border-border/50">
                        {msg.quiz.options.map((opt, optIdx) => {
                          const isSelected = msg.selectedOptionIndex === optIdx;
                          const isCorrect = optIdx === msg.quiz!.correctIndex;
                          const showResult = msg.isAnswered;

                          let btnStyle = "bg-secondary/60 hover:bg-primary/10 hover:border-primary/40 text-foreground border-border";
                          if (showResult) {
                            if (isCorrect) {
                              btnStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold";
                            } else if (isSelected) {
                              btnStyle = "bg-destructive/15 border-destructive text-destructive font-bold";
                            } else {
                              btnStyle = "opacity-50 border-border text-muted-foreground";
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={msg.isAnswered}
                              onClick={() => handleOptionSelect(msg.id, optIdx, msg.quiz!)}
                              className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 text-xs ${btnStyle}`}
                            >
                              <span className="font-mono font-bold text-[11px] h-5 w-5 rounded-md bg-black/5 dark:bg-white/10 flex items-center justify-center shrink-0">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="flex-1 leading-snug">{opt}</span>
                              {showResult && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              )}
                              {showResult && isSelected && !isCorrect && (
                                <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Follow-up Suggestion Chips under AI message */}
                    {msg.sender === "ai" && msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center gap-1.5 flex-wrap">
                        {msg.followUps.map((chip, chipIdx) => (
                          <button
                            key={chipIdx}
                            onClick={() => handleSend(chip, chip.includes("Quiz") ? "mock_quiz" : "chat")}
                            className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/25 transition-colors"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.disclaimer && (
                      <div className="mt-2.5 pt-2 border-t border-border/40 text-[10px] text-muted-foreground flex items-center gap-1.5">
                        <Shield className="h-3 w-3 text-primary flex-shrink-0" />
                        <span className="line-clamp-2">{msg.disclaimer}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 p-3 bg-background border border-primary/20 rounded-2xl max-w-[75%] shadow-xs">
                  <div className="animate-spin h-3.5 w-3.5 border-2 border-primary border-t-transparent rounded-full" />
                  <span className="text-xs font-semibold text-primary">Consulting UK Highway Code 2026...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Footer Link */}
            <div className="px-4 py-2 bg-secondary/30 border-t border-border/50 flex items-center justify-between text-[11px]">
              <Link
                to="/quiz"
                onClick={() => setIsOpen(false)}
                className="font-bold text-primary hover:underline flex items-center gap-1"
              >
                <BookOpen className="h-3 w-3" /> Full 800+ Mock Exam
              </Link>
              <Link
                to="/find-instructors"
                onClick={() => setIsOpen(false)}
                className="font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <Car className="h-3 w-3" /> Find Instructors
              </Link>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-border bg-background flex items-center gap-2"
            >
              <Input
                placeholder="Ask about roundabouts, speed limits, stopping distance…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="h-10 text-xs bg-secondary/50 rounded-xl border-border focus:border-primary"
              />
              <Button
                type="submit"
                size="sm"
                disabled={loading || !input.trim()}
                className="h-10 w-10 p-0 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button with Glowing Emerald Aura */}
      {!isOpen && (
        <div className="relative group">
          {/* Welcome Speech Bubble (shown initially) */}
          {!hasOpenedBefore && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1 }}
              className="absolute bottom-16 right-0 mb-2 w-64 p-3 rounded-2xl bg-card border border-primary/30 shadow-2xl text-left pointer-events-auto"
            >
              <div className="flex items-start gap-2.5">
                <div className="h-7 w-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-xs text-foreground">Highway Code AI Tutor</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    Practice theory questions, stopping distances & roundabouts rules!
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(true)}
                className="mt-2 w-full text-center py-1 rounded-lg bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 transition-colors"
              >
                Ask a Question 🚀
              </button>
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsOpen(true)}
            className="relative h-15 w-15 rounded-2xl bg-gradient-to-br from-primary via-emerald-600 to-accent text-white shadow-[0_0_30px_hsl(152_95%_42%/0.45),0_10px_25px_-5px_hsl(158_84%_37%/0.5)] flex items-center justify-center border border-white/30 transition-transform"
            aria-label="Open AI Highway Code Tutor"
          >
            <Brain className="h-7 w-7 text-white drop-shadow-sm" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 border-2 border-white"></span>
            </span>
          </motion.button>
        </div>
      )}
    </div>
  );
};

export default AIHighwayCodeTutorWidget;
