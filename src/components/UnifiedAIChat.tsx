import { useState, useRef, useEffect } from "react";
import {
  Brain, Send, Sparkles, RefreshCw, Square, MessageSquare, Plus, Trash2,
  ChevronDown, ShieldAlert, CheckCircle2, User, Bot, HelpCircle,
  GraduationCap, Briefcase, HeartHandshake, Shield, Settings2, Coins,
  ThumbsUp, ThumbsDown, BookOpen, CalendarCheck, LifeBuoy, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { aiApi, type AiModule, type AIConversation } from "@/lib/api-client";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  tokens?: number;
  costGbp?: number;
  sources?: Array<{ rule: string; topic: string; reference: string }>;
  suggestHandoff?: boolean;
  suggestedReason?: string | null;
  suggestedCategory?: string;
  suggestedPriority?: string;
  escalatedTicketNumber?: string;
}

interface Props {
  defaultModule?: AiModule;
  allowedModules?: AiModule[];
  schoolId?: string;
}

const MODULE_META: Record<AiModule, { label: string; icon: any; placeholder: string; prompts: string[] }> = {
  learner_tutor: {
    label: "Learner Theory Tutor",
    icon: GraduationCap,
    placeholder: "Ask about Highway Code rules, road signs, or stopping distances...",
    prompts: [
      "Stopping distances at 30, 50, and 70 mph",
      "Explain rules for indicating on roundabouts",
      "Give me a mock theory test question",
      "What are the DVSA show me tell me questions?",
    ],
  },
  instructor_assistant: {
    label: "Instructor Assistant",
    icon: Briefcase,
    placeholder: "Draft lesson notes, pupil progress reports, or mock test feedback...",
    prompts: [
      "Generate structured lesson notes for roundabout practice",
      "Draft encouraging parent update for today's lesson",
      "Formulate remedial exercises for poor clutch control",
      "Explain serious vs minor faults for reverse parking",
    ],
  },
  support_bot: {
    label: "Platform Support",
    icon: HelpCircle,
    placeholder: "Ask about lesson bookings, cancellations, or Stripe payments...",
    prompts: [
      "What is the lesson cancellation and refund policy?",
      "How do I reschedule a driving lesson?",
      "How do instructor Stripe payouts work?",
      "How do I find automatic instructors near me?",
    ],
  },
  parent_assistant: {
    label: "Parent Driving Guide",
    icon: HeartHandshake,
    placeholder: "Ask about your child's driving progress and safe private practice...",
    prompts: [
      "Tips for accompanying private practice safely",
      "What are the main causes of test failure to watch out for?",
      "How many total hours of driving lessons are recommended?",
      "How does VisualDrive track test readiness scores?",
    ],
  },
  admin_assistant: {
    label: "Admin Intelligence",
    icon: Shield,
    placeholder: "Query platform token usage, school analytics, and revenue...",
    prompts: [
      "Summarize platform token consumption today",
      "Show active instructor verification compliance",
      "What are our top performing teaching postcodes?",
    ],
  },
};

export const UnifiedAIChat = ({
  defaultModule = "learner_tutor",
  allowedModules = ["learner_tutor", "instructor_assistant", "support_bot", "parent_assistant", "admin_assistant"],
  schoolId,
}: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeModule, setActiveModule] = useState<AiModule>(defaultModule);
  const [provider, setProvider] = useState<"openai" | "anthropic" | "mock">("openai");
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "ai",
      text: "Hello! I am your VisualDrive AI Assistant. Select a module or ask me any question below.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [usageStats, setUsageStats] = useState<{ totalTokens: number; totalCostGbp: number } | null>(null);

  // Human Escalation state
  const [escalationDialogOpen, setEscalationDialogOpen] = useState(false);
  const [escalationForm, setEscalationForm] = useState({
    subject: "",
    description: "",
    category: "general",
    priority: "medium",
    escalationReason: "user_request",
  });
  const [escalating, setEscalating] = useState(false);
  const [activeTicket, setActiveTicket] = useState<{ number: string; priority: string; status: string } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversation history and usage stats
  useEffect(() => {
    if (!user) return;
    void (async () => {
      const convRes = await aiApi.getConversations(activeModule);
      if (convRes.success && convRes.data) {
        setConversations(convRes.data);
      }
      const usageRes = await aiApi.getUsageStats();
      if (usageRes.success && usageRes.data) {
        setUsageStats({
          totalTokens: usageRes.data.totalTokens || 0,
          totalCostGbp: usageRes.data.totalCostGbp || 0,
        });
      }
    })();
  }, [user, activeModule]);

  // Load messages when selecting a previous conversation
  const handleSelectConversation = async (convId: string) => {
    setActiveConversationId(convId);
    const res = await aiApi.getConversationMessages(convId);
    if (res.success && res.data) {
      const formatted: Message[] = res.data.map((m) => ({
        id: m.id,
        sender: m.role === "assistant" ? "ai" : "user",
        text: m.content,
        timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        tokens: (m.prompt_tokens || 0) + (m.completion_tokens || 0),
      }));
      setMessages(formatted.length > 0 ? formatted : messages);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([
      {
        id: `initial-${Date.now()}`,
        sender: "ai",
        text: `Starting new conversation in ${MODULE_META[activeModule].label}. How can I assist you?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
      toast({ title: "Generation Stopped", description: "Response generation was cancelled." });
    }
  };

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || input).trim();
    if (!prompt || isGenerating) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");
    setIsGenerating(true);

    const aiMessageId = `ai-${Date.now()}`;
    const initialAiMessage: Message = {
      id: aiMessageId,
      sender: "ai",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, initialAiMessage]);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // First attempt streaming
      await aiApi.chatStream(
        {
          prompt,
          module: activeModule,
          provider,
          conversationId: activeConversationId || undefined,
          schoolId,
        },
        {
          signal: controller.signal,
          onChunk: (chunk) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMessageId ? { ...m, text: m.text + chunk } : m))
            );
          },
          onDone: (meta: any) => {
            if (meta.conversationId && !activeConversationId) {
              setActiveConversationId(meta.conversationId);
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMessageId
                  ? {
                      ...m,
                      tokens: (meta.promptTokens || 0) + (meta.completionTokens || 0),
                      costGbp: meta.estimatedCostGbp,
                      sources: meta.sources || [],
                      suggestHandoff: meta.suggestHandoff,
                      suggestedReason: meta.suggestedReason,
                      suggestedCategory: meta.suggestedCategory,
                      suggestedPriority: meta.suggestedPriority,
                    }
                  : m
              )
            );
            setIsGenerating(false);
            abortControllerRef.current = null;
          },
          onError: async (streamErr) => {
            console.warn("Stream error, falling back to standard chat:", streamErr);
            // Fallback to non-streaming chat
            const fallbackRes = await aiApi.chat({
              prompt,
              module: activeModule,
              provider,
              conversationId: activeConversationId || undefined,
              schoolId,
            });

            if (fallbackRes.success && fallbackRes.data) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === aiMessageId
                    ? {
                        ...m,
                        text: fallbackRes.data?.answer || "No response received",
                        tokens: (fallbackRes.data?.promptTokens || 0) + (fallbackRes.data?.completionTokens || 0),
                        costGbp: fallbackRes.data?.estimatedCostGbp,
                        sources: (fallbackRes.data as any)?.sources || [],
                        suggestHandoff: fallbackRes.data?.suggestHandoff,
                        suggestedReason: fallbackRes.data?.suggestedReason,
                        suggestedCategory: fallbackRes.data?.suggestedCategory,
                        suggestedPriority: fallbackRes.data?.suggestedPriority,
                      }
                    : m
                )
              );
              if (fallbackRes.data.conversationId && !activeConversationId) {
                setActiveConversationId(fallbackRes.data.conversationId);
              }
            } else {
              throw new Error(fallbackRes.error?.message || "AI service unavailable");
            }
            setIsGenerating(false);
            abortControllerRef.current = null;
          },
        }
      );
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMessageId
              ? {
                  ...m,
                  text: `An error occurred: ${err.message || "Could not complete request"}. Please try again.`,
                }
              : m
          )
        );
      }
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleRetry = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === "user");
    if (lastUserMsg) {
      handleSend(lastUserMsg.text);
    }
  };

  const handleGenerateStudyPlan = async () => {
    setIsGenerating(true);
    try {
      const res = await aiApi.generateStudyPlan();
      if (res.success && res.data?.plan) {
        const plan = res.data.plan;
        const formattedSchedule = plan.dailySchedule
          .map((d: any) => `• **${d.title}**: ${d.tasks.join(", ")} (Target: ${d.targetScore})`)
          .join("\n");

        const planText = `### 📅 Your Personalised Driving Theory Study Plan\n\n` +
          `**Days Remaining:** ${plan.daysRemaining} days\n` +
          `**Target Focus Areas:** ${plan.weakTopics.join(", ")}\n` +
          `**Review Queue:** ${plan.wrongAnswersCount} questions to reinforce\n\n` +
          `**Daily Roadmap:**\n${formattedSchedule}\n\n` +
          `*${plan.disclaimer}*`;

        setMessages((prev) => [
          ...prev,
          {
            id: `plan-${Date.now()}`,
            sender: "ai",
            text: planText,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        toast({ title: "Study Plan Generated", description: "Personalized based on your weak areas and test date." });
      } else {
        throw new Error(res.error?.message || "Failed to generate study plan");
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFeedback = (isPositive: boolean) => {
    toast({
      title: isPositive ? "Thanks for your feedback! 👍" : "Feedback recorded 👎",
      description: "We use learner feedback to keep our Highway Code explanations accurate.",
    });
  };

  const handleEscalate = async () => {
    if (!escalationForm.subject.trim() || !escalationForm.description.trim() || escalating) return;
    setEscalating(true);
    try {
      const res = await aiApi.escalateSupport({
        conversationId: activeConversationId || undefined,
        subject: escalationForm.subject.trim(),
        description: escalationForm.description.trim(),
        category: escalationForm.category,
        priority: escalationForm.priority,
        escalationReason: escalationForm.escalationReason,
        schoolId,
        aiSummary: `Escalated from Support Bot. Reason: ${escalationForm.escalationReason}. Subject: ${escalationForm.subject}.`,
      });

      if (res.success && res.data) {
        const t = res.data.ticket;
        setActiveTicket({ number: t.ticket_number, priority: t.priority, status: t.status });
        setEscalationDialogOpen(false);

        // Append confirmation to chat
        const confirmMsg: Message = {
          id: `esc-${Date.now()}`,
          sender: "ai",
          text: `🛡️ **Case Escalated to Human Support (Ticket #${t.ticket_number})**\n\n` +
            `• **Category:** ${t.category.replace("_", " ").toUpperCase()}\n` +
            `• **Priority:** ${t.priority.toUpperCase()}\n` +
            `• **Target SLA:** Under 4 hours\n\n` +
            `Your case and conversation history have been forwarded to our live support team. An agent will contact you shortly.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          escalatedTicketNumber: t.ticket_number,
        };
        setMessages((prev) => [...prev, confirmMsg]);
        toast({
          title: `Ticket #${t.ticket_number} Created`,
          description: "Our human support team has been notified.",
        });
      } else {
        throw new Error(res.error?.message || "Failed to escalate ticket");
      }
    } catch (err: any) {
      toast({
        title: "Escalation Failed",
        description: err.message || "Please try again or email support@visualdrive.co.uk",
        variant: "destructive",
      });
    } finally {
      setEscalating(false);
    }
  };

  const meta = MODULE_META[activeModule];
  const IconComponent = meta.icon;

  return (
    <Card className="border-border/60 shadow-sm flex flex-col h-[700px] max-w-4xl mx-auto">
      {/* Header with Module & Provider Selector */}
      <CardHeader className="py-3 px-4 border-b border-border/50 bg-secondary/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <IconComponent className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-semibold">{meta.label}</CardTitle>
                <Badge variant="secondary" className="text-[10px] py-0 px-1.5 capitalize">
                  {provider}
                </Badge>
              </div>
              <CardDescription className="text-[11px]">
                Powered by VisualDrive 2.0 Central AI Layer
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Module Picker */}
            <Select
              value={activeModule}
              onValueChange={(val) => {
                setActiveModule(val as AiModule);
                handleNewChat();
              }}
            >
              <SelectTrigger className="h-8 text-xs w-[170px]">
                <SelectValue placeholder="Select Module" />
              </SelectTrigger>
              <SelectContent>
                {allowedModules.map((m) => {
                  const mMeta = MODULE_META[m];
                  return (
                    <SelectItem key={m} value={m} className="text-xs">
                      {mMeta.label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {/* Provider Picker */}
            <Select
              value={provider}
              onValueChange={(val: any) => setProvider(val)}
            >
              <SelectTrigger className="h-8 text-xs w-[110px]">
                <SelectValue placeholder="Provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai" className="text-xs">OpenAI</SelectItem>
                <SelectItem value="anthropic" className="text-xs">Anthropic</SelectItem>
                <SelectItem value="mock" className="text-xs">Offline / Mock</SelectItem>
              </SelectContent>
            </Select>

            {activeModule === "learner_tutor" && (
              <Button
                variant="secondary"
                size="sm"
                className="h-8 px-2.5 text-xs gap-1 hidden sm:flex"
                onClick={handleGenerateStudyPlan}
                disabled={isGenerating}
                title="Generate personalized revision plan"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-primary" />
                Study Plan
              </Button>
            )}

            {activeModule === "support_bot" && (
              <Button
                variant="secondary"
                size="sm"
                className="h-8 px-2.5 text-xs gap-1 hidden sm:flex text-amber-700 dark:text-amber-300 border border-amber-300/40 bg-amber-500/10 hover:bg-amber-500/20"
                onClick={() => {
                  setEscalationForm({
                    subject: input.trim() || "Customer Support Assistance",
                    description: messages.filter((m) => m.sender === "user").pop()?.text || "I need assistance from a human support agent.",
                    category: "general",
                    priority: "medium",
                    escalationReason: "user_request",
                  });
                  setEscalationDialogOpen(true);
                }}
                title="Escalate to Human Support"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-amber-600" />
                Human Support
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 text-xs"
              onClick={handleNewChat}
              title="New Conversation"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              New
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Messages Stream Area */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-background/50">
        {/* Active Support Ticket Banner */}
        {activeTicket && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 px-3.5 py-2.5 rounded-lg text-xs flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                Active Case: <strong>#{activeTicket.number}</strong> ({activeTicket.priority.toUpperCase()} priority)
              </span>
            </div>
            <span className="text-[11px] opacity-80 shrink-0">Human SLA &lt; 4h</span>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 max-w-[85%] ${
              m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-xs ${
                m.sender === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground border border-border/60"
              }`}
            >
              {m.sender === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5 text-primary" />}
            </div>

            <div className="space-y-1">
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.sender === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-none"
                    : "bg-card border border-border/60 text-foreground rounded-tl-none shadow-sm"
                }`}
              >
                {m.text || (
                  <span className="flex items-center gap-1.5 text-muted-foreground animate-pulse">
                    <Sparkles className="h-3 w-3" /> Thinking...
                  </span>
                )}

                {/* Source Citations Badges */}
                {m.sources && m.sources.length > 0 && (
                  <div className="pt-2 mt-2 border-t border-border/40 flex flex-wrap items-center gap-1">
                    <span className="text-[10px] text-muted-foreground mr-0.5 flex items-center gap-1">
                      <BookOpen className="h-2.5 w-2.5" /> Sources:
                    </span>
                    {m.sources.map((s, sIdx) => (
                      <Badge key={sIdx} variant="outline" className="text-[9px] py-0 px-1.5 bg-background/60 font-mono">
                        {s.rule}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Inline Human Escalation Suggestion */}
                {m.suggestHandoff && !activeTicket && (
                  <div className="mt-2.5 pt-2 border-t border-amber-500/20 flex items-center justify-between gap-2 flex-wrap bg-amber-500/10 p-2.5 rounded-lg">
                    <div className="text-[11px] text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>This inquiry may require human agent intervention ({m.suggestedReason?.replace("_", " ")}).</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs border-amber-500/40 text-amber-800 dark:text-amber-200 hover:bg-amber-500/20"
                      onClick={() => {
                        setEscalationForm({
                          subject: `Escalation: ${m.suggestedReason?.replace("_", " ") || "Support Inquiry"}`,
                          description: messages.filter((msg) => msg.sender === "user").pop()?.text || "Customer requested human review.",
                          category: m.suggestedCategory || "general",
                          priority: m.suggestedPriority || "medium",
                          escalationReason: m.suggestedReason || "user_request",
                        });
                        setEscalationDialogOpen(true);
                      }}
                    >
                      <LifeBuoy className="h-3 w-3 mr-1" /> Escalate to Human Support
                    </Button>
                  </div>
                )}
              </div>

              <div
                className={`flex items-center gap-2 text-[10px] text-muted-foreground px-1 ${
                  m.sender === "user" ? "justify-end" : "justify-between"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{m.timestamp}</span>
                  {m.tokens ? <span>• {m.tokens} tokens</span> : null}
                  {m.costGbp ? <span>• £{m.costGbp.toFixed(4)}</span> : null}
                </div>

                {/* Feedback Buttons for AI messages */}
                {m.sender === "ai" && m.id !== "initial" && (
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => handleFeedback(true)}
                      className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                      title="Helpful explanation"
                    >
                      <ThumbsUp className="h-2.5 w-2.5" />
                    </button>
                    <button
                      onClick={() => handleFeedback(false)}
                      className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                      title="Not helpful"
                    >
                      <ThumbsDown className="h-2.5 w-2.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 border-t border-border/40 bg-secondary/10 flex items-center gap-1.5 overflow-x-auto text-xs no-scrollbar">
        <span className="text-[11px] font-medium text-muted-foreground shrink-0">Suggestions:</span>
        {meta.prompts.map((p, idx) => (
          <button
            key={idx}
            disabled={isGenerating}
            onClick={() => handleSend(p)}
            className="text-[11px] shrink-0 bg-background hover:bg-secondary/80 border border-border/60 px-2.5 py-1 rounded-full text-foreground/80 hover:text-foreground transition-colors disabled:opacity-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input & Control Footer */}
      <div className="p-3 border-t border-border/60 bg-card">
        <div className="flex gap-2 items-center">
          <Input
            value={input}
            disabled={isGenerating}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={meta.placeholder}
            className="text-xs h-9 bg-background"
          />

          {isGenerating ? (
            <Button
              size="sm"
              variant="destructive"
              className="h-9 px-3 text-xs gap-1"
              onClick={handleStopGeneration}
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </Button>
          ) : (
            <Button
              size="sm"
              className="h-9 px-3 text-xs gap-1"
              disabled={!input.trim()}
              onClick={() => handleSend()}
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </Button>
          )}

          <Button
            size="sm"
            variant="ghost"
            className="h-9 px-2 text-xs text-muted-foreground"
            onClick={handleRetry}
            disabled={isGenerating || messages.length <= 1}
            title="Retry last response"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Footer Notice & Cost Tracker */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-2 px-1">
          <span>Official DVSA Highway Code & Platform Knowledge Base. Independent Provider Adapter.</span>
          {usageStats && (
            <span className="font-mono flex items-center gap-1">
              <Coins className="h-3 w-3 text-amber-500" />
              Today: {usageStats.totalTokens} tokens (~£{usageStats.totalCostGbp})
            </span>
          )}
        </div>
      </div>

      {/* ─── HUMAN ESCALATION DIALOG ────────────────────────────────────────── */}
      <Dialog open={escalationDialogOpen} onOpenChange={setEscalationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <LifeBuoy className="h-5 w-5 text-amber-600" /> Escalate to Human Support
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a formal support ticket. Our team will review your conversation history and respond within 4 hours.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Subject</label>
              <Input
                value={escalationForm.subject}
                onChange={(e) => setEscalationForm({ ...escalationForm, subject: e.target.value })}
                placeholder="Brief summary of your issue"
                className="h-8 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Category</label>
                <Select
                  value={escalationForm.category}
                  onValueChange={(val) => setEscalationForm({ ...escalationForm, category: val })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="booking">Lesson Booking</SelectItem>
                    <SelectItem value="payment">Payment / Refund</SelectItem>
                    <SelectItem value="dispute">Dispute</SelectItem>
                    <SelectItem value="safeguarding">Safeguarding</SelectItem>
                    <SelectItem value="account">Account / Login</SelectItem>
                    <SelectItem value="instructor_verification">Instructor Verification</SelectItem>
                    <SelectItem value="technical">Technical Issue</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Priority</label>
                <Select
                  value={escalationForm.priority}
                  onValueChange={(val) => setEscalationForm({ ...escalationForm, priority: val })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Issue Details</label>
              <Textarea
                value={escalationForm.description}
                onChange={(e) => setEscalationForm({ ...escalationForm, description: e.target.value })}
                placeholder="Describe your issue or what help is needed..."
                className="h-24 text-xs resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEscalationDialogOpen(false)}
              disabled={escalating}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleEscalate}
              disabled={!escalationForm.subject.trim() || !escalationForm.description.trim() || escalating}
            >
              {escalating ? "Submitting Ticket..." : "Submit Support Ticket"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default UnifiedAIChat;
