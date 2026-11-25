import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Brain, Send, X, Sparkles, BookOpen,
  Car, Shield, CheckCircle2, RotateCw, ChevronRight, Check, AlertCircle,
  HelpCircle, Trash2, ExternalLink, Trophy, Volume2, VolumeX, Mic, MicOff,
  Sliders, Compass, Eye, Navigation, CloudRain, Snowflake, Sun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  resolveHighwayCodeQuery,
  QuizQuestion,
  calculateStoppingDistance,
  StoppingDistanceResult
} from "@/services/aiTutorService";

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
  interactiveType?: "stopping_calculator" | "roundabout_navigator";
  followUps?: string[];
}

const QUICK_PROMPTS = [
  { label: "⚡ AI Auto-Approver", route: "/auto-approval" },
  { label: "🛑 Stopping Distances", query: "stopping distances" },
  { label: "🔄 Roundabouts Rules", query: "roundabouts rules" },
  { label: "❓ Mock Theory Quiz", query: "Give me a mock theory test question", mode: "mock_quiz" },
  { label: "🎬 Hazard Perception", query: "hazard perception practice", route: "/quiz?mode=hazard-perception" },
  { label: "🚗 Show Me Tell Me", query: "show me tell me vehicle safety" },
  { label: "🚶 Pedestrian Crossings", query: "pedestrian crossings differences" },
  { label: "⚡ Speed Limits", query: "national speed limits uk" },
  { label: "🛣️ Motorway Red X", query: "motorway rules red x" },
];

export const AIHighwayCodeTutorWidget = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [recognitionSupported, setRecognitionSupported] = useState(false);

  // Interactive Stopping Distance local state
  const [calcSpeed, setCalcSpeed] = useState<number>(30);
  const [calcCondition, setCalcCondition] = useState<"dry" | "wet" | "ice">("dry");

  // Interactive Roundabout Navigator local state
  const [selectedExit, setSelectedExit] = useState<1 | 2 | 3>(1);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "ai",
      text: "Hello! I am your official UK Highway Code & Theory AI Tutor. 🇬🇧🚗\n\nAsk me any question about UK road rules, speed limits, road signs, or tap one of the interactive tools below to master your driving theory!",
      disclaimer: "VisualDrive AI Tutor provides theory guidance and is not a replacement for an Approved Driving Instructor (ADI).",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      followUps: ["🛑 Stopping Distances", "🔄 Roundabouts Rules", "❓ Mock Theory Quiz", "🎬 Hazard Perception"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Check speech synthesis & recognition capabilities
  useEffect(() => {
    if (typeof window !== "undefined") {
      setSpeechSupported("speechSynthesis" in window);
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        setRecognitionSupported(true);
      }
    }
  }, []);

  // Global event listener to open bot from QuickSwitch or other buttons
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-ai-tutor", handleOpen);
    return () => window.removeEventListener("open-ai-tutor", handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setHasOpenedBefore(true);
      scrollToBottom();
    } else {
      // Stop speech when closed
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  }, [messages, isOpen]);

  // Read message aloud in British English
  const speakText = useCallback((rawText: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    // Clean markdown for speech
    const cleanText = rawText
      .replace(/[#*`_~]/g, "")
      .replace(/\[A\]|\[B\]|\[C\]|\[D\]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick UK English voice if available
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find((v) => v.lang === "en-GB" || v.name.includes("UK") || v.name.includes("British"));
    if (ukVoice) utterance.voice = ukVoice;
    else utterance.lang = "en-GB";

    window.speechSynthesis.speak(utterance);
  }, []);

  // Speech Recognition (Microphone)
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-GB";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          handleSend(transcript);
        }
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSend = async (queryText?: string, mode = "chat") => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || loading) return;

    // Check if query is direct hazard navigation
    if (textToSend.toLowerCase().includes("hazard") || textToSend.toLowerCase().includes("hazard perception")) {
      navigate("/quiz?mode=hazard-perception");
      setIsOpen(false);
      return;
    }

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput("");
    setLoading(true);

    // Instant Query Resolution (50ms)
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
        interactiveType: result.interactiveType,
        followUps: result.followUps,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setLoading(false);

      // Auto-speak if voice is enabled
      if (voiceEnabled) {
        speakText(result.answer);
      }
    }, 120);
  };

  const handleOptionSelect = (messageId: string, optionIndex: number, quiz: QuizQuestion) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, selectedOptionIndex: optionIndex, isAnswered: true } : m
      )
    );

    const isCorrect = optionIndex === quiz.correctIndex;
    const nextScore = {
      correct: isCorrect ? quizScore.correct + 1 : quizScore.correct,
      total: quizScore.total + 1,
    };
    setQuizScore(nextScore);

    // Follow-up answer explanation from AI
    setTimeout(() => {
      const explanationText = isCorrect
        ? `🎉 **Spot On! Correct Answer:** ${String.fromCharCode(65 + optionIndex)}) ${quiz.options[optionIndex]}\n\n${quiz.explanation}\n\n*Your Score: ${nextScore.correct}/${nextScore.total} ⭐*`
        : `❌ **Not Quite.** You selected: ${String.fromCharCode(65 + optionIndex)}) ${quiz.options[optionIndex]}.\n\n**Correct Answer was:** ${String.fromCharCode(65 + quiz.correctIndex)}) ${quiz.options[quiz.correctIndex]}\n\n${quiz.explanation}\n\n*Your Score: ${nextScore.correct}/${nextScore.total} ⭐*`;

      const explanationMsg: Message = {
        id: `ai-exp-${Date.now()}`,
        sender: "ai",
        text: explanationText,
        disclaimer: "DVSA Theory Question Analysis",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        followUps: ["Next Question ➡️", "🛑 Stopping Distances", "🎬 Hazard Perception"],
      };

      setMessages((prev) => [...prev, explanationMsg]);
      if (voiceEnabled) speakText(explanationText);
    }, 250);
  };

  const clearChat = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setMessages([
      {
        id: "initial-cleared",
        sender: "ai",
        text: "Chat cleared! How can I help you with your UK Highway Code theory revision?",
        disclaimer: "VisualDrive AI Highway Code Tutor",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        followUps: ["🛑 Stopping Distances", "🔄 Roundabouts Rules", "❓ Mock Theory Quiz", "🎬 Hazard Perception"],
      },
    ]);
    setQuizScore({ correct: 0, total: 0 });
  };

  // Live calculated stopping distance object
  const stoppingData: StoppingDistanceResult = calculateStoppingDistance(calcSpeed, calcCondition);

  return (
    <>
      {/* ─── FLOATING TOGGLE PILL BUTTON ─── */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
        <AnimatePresence>
          {!isOpen && !hasOpenedBefore && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-card text-foreground px-3.5 py-2 rounded-2xl shadow-xl border border-emerald-500/30 flex items-center gap-2 text-xs font-semibold cursor-pointer hidden sm:flex hover:border-emerald-500"
              onClick={() => setIsOpen(true)}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Ask Highway Code AI 🇬🇧</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsOpen(!isOpen)}
          className="relative h-14 w-14 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white shadow-2xl flex items-center justify-center border-2 border-white/30 hover:shadow-emerald-500/40 transition-shadow focus:outline-none"
          aria-label="Toggle Highway Code AI Tutor"
        >
          {isOpen ? (
            <X className="h-6 w-6 text-white" />
          ) : (
            <>
              <Brain className="h-7 w-7 text-white" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-400 border-2 border-white" />
              </span>
            </>
          )}
        </motion.button>
      </div>

      {/* ─── CHAT DRAWER / WINDOW ─── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[460px] h-[640px] max-h-[85vh] bg-card/95 backdrop-blur-xl border border-emerald-500/30 rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 text-white p-4 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Brain className="h-6 w-6 text-emerald-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm tracking-wide">Highway Code AI Tutor</h3>
                    <Badge className="bg-emerald-400/20 text-emerald-100 border-emerald-300/30 text-[10px] px-1.5 py-0 h-4">
                      DVSA 2026
                    </Badge>
                  </div>
                  <p className="text-[11px] text-emerald-100/90 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 inline-block animate-pulse" />
                    Instant Answers • Voice • Interactive Quiz
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Voice Readout Toggle */}
                {speechSupported && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const next = !voiceEnabled;
                      setVoiceEnabled(next);
                      if (!next && typeof window !== "undefined" && window.speechSynthesis) {
                        window.speechSynthesis.cancel();
                      }
                    }}
                    title={voiceEnabled ? "Mute voice readout" : "Enable UK Voice readout"}
                    className={`h-8 w-8 rounded-full text-white hover:bg-white/20 ${voiceEnabled ? "bg-white/25 text-emerald-200" : ""}`}
                  >
                    {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-70" />}
                  </Button>
                )}

                {/* Score Counter */}
                {quizScore.total > 0 && (
                  <Badge variant="secondary" className="bg-white/20 text-white font-mono text-[11px] px-2 py-0.5">
                    ⭐ {quizScore.correct}/{quizScore.total}
                  </Badge>
                )}

                {/* Clear Chat */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearChat}
                  title="Clear chat"
                  className="h-8 w-8 rounded-full text-white/80 hover:text-white hover:bg-white/20"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>

                {/* Close Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 rounded-full text-white/80 hover:text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Top Shortlinks Pill Bar */}
            <div className="px-3 py-2 bg-secondary/40 border-b border-border/40 flex items-center justify-between text-[11px] shrink-0">
              <span className="text-muted-foreground font-medium">Quick Jump:</span>
              <div className="flex items-center gap-2">
                <Link
                  to="/auto-approval"
                  onClick={() => setIsOpen(false)}
                  className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-0.5"
                >
                  <Zap className="h-3 w-3 fill-current" /> Auto-Approvals
                </Link>
                <span className="text-muted-foreground/40">•</span>
                <Link
                  to="/quiz?mode=hazard-perception"
                  onClick={() => setIsOpen(false)}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
                >
                  <Eye className="h-3 w-3" /> Hazard
                </Link>
                <span className="text-muted-foreground/40">•</span>
                <Link
                  to="/quiz"
                  onClick={() => setIsOpen(false)}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
                >
                  <Trophy className="h-3 w-3" /> Theory
                </Link>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-emerald-600 text-white rounded-br-none shadow-md"
                        : "bg-secondary/70 text-foreground border border-border/60 rounded-bl-none shadow-sm"
                    }`}
                  >
                    <div className="whitespace-pre-line">{m.text}</div>

                    {/* Interactive Stopping Distance Calculator Widget */}
                    {m.interactiveType === "stopping_calculator" && (
                      <div className="mt-3 p-3 rounded-xl bg-card border border-emerald-500/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                            <Sliders className="h-3.5 w-3.5" /> Interactive Stopping Distance Meter
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            Rule 126
                          </Badge>
                        </div>

                        {/* Speed Selector Buttons */}
                        <div>
                          <label className="text-[10px] text-muted-foreground font-medium block mb-1">
                            Vehicle Speed: <strong className="text-foreground">{calcSpeed} mph</strong>
                          </label>
                          <div className="grid grid-cols-6 gap-1">
                            {[20, 30, 40, 50, 60, 70].map((s) => (
                              <button
                                key={s}
                                onClick={() => setCalcSpeed(s)}
                                className={`py-1 text-[11px] rounded-lg font-bold border transition-colors ${
                                  calcSpeed === s
                                    ? "bg-emerald-600 text-white border-emerald-600"
                                    : "bg-secondary hover:bg-secondary/80 border-border text-foreground"
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Weather Condition Pills */}
                        <div>
                          <label className="text-[10px] text-muted-foreground font-medium block mb-1">
                            Road Weather:
                          </label>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              onClick={() => setCalcCondition("dry")}
                              className={`py-1 px-2 text-[10px] rounded-lg font-semibold flex items-center justify-center gap-1 border transition-colors ${
                                calcCondition === "dry"
                                  ? "bg-amber-500 text-white border-amber-500"
                                  : "bg-secondary text-foreground border-border"
                              }`}
                            >
                              <Sun className="h-3 w-3" /> Dry (1x)
                            </button>
                            <button
                              onClick={() => setCalcCondition("wet")}
                              className={`py-1 px-2 text-[10px] rounded-lg font-semibold flex items-center justify-center gap-1 border transition-colors ${
                                calcCondition === "wet"
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-secondary text-foreground border-border"
                              }`}
                            >
                              <CloudRain className="h-3 w-3" /> Wet (2x)
                            </button>
                            <button
                              onClick={() => setCalcCondition("ice")}
                              className={`py-1 px-2 text-[10px] rounded-lg font-semibold flex items-center justify-center gap-1 border transition-colors ${
                                calcCondition === "ice"
                                  ? "bg-cyan-600 text-white border-cyan-600"
                                  : "bg-secondary text-foreground border-border"
                              }`}
                            >
                              <Snowflake className="h-3 w-3" /> Ice (10x)
                            </button>
                          </div>
                        </div>

                        {/* Results Breakdown Bars */}
                        <div className="space-y-1.5 pt-1 border-t border-border/40 text-[10px]">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Thinking Distance:</span>
                            <span className="font-semibold">{stoppingData.thinkingFeet} ft ({stoppingData.thinkingMeters} m)</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (stoppingData.thinkingFeet / stoppingData.totalFeet) * 100)}%` }} />
                          </div>

                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Braking Distance:</span>
                            <span className="font-semibold">{stoppingData.brakingFeet} ft ({stoppingData.brakingMeters} m)</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                            <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (stoppingData.brakingFeet / stoppingData.totalFeet) * 100)}%` }} />
                          </div>

                          <div className="flex justify-between pt-1 border-t border-border/30 font-bold text-xs text-emerald-600 dark:text-emerald-400">
                            <span>Total Distance:</span>
                            <span>{stoppingData.totalFeet} ft / {stoppingData.totalMeters} m (~{stoppingData.carLengths} car lengths)</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Interactive Roundabout Navigator Mini-Tool */}
                    {m.interactiveType === "roundabout_navigator" && (
                      <div className="mt-3 p-3 rounded-xl bg-card border border-emerald-500/30 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <Compass className="h-3.5 w-3.5" /> Roundabout Lane & Signal Navigator
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            Rules 185-188
                          </Badge>
                        </div>

                        {/* Exit Selector Tabs */}
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            onClick={() => setSelectedExit(1)}
                            className={`py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              selectedExit === 1
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : "bg-secondary text-foreground border-border"
                            }`}
                          >
                            1st Exit (Left)
                          </button>
                          <button
                            onClick={() => setSelectedExit(2)}
                            className={`py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              selectedExit === 2
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : "bg-secondary text-foreground border-border"
                            }`}
                          >
                            2nd Exit (Straight)
                          </button>
                          <button
                            onClick={() => setSelectedExit(3)}
                            className={`py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              selectedExit === 3
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : "bg-secondary text-foreground border-border"
                            }`}
                          >
                            3rd+ Exit (Right)
                          </button>
                        </div>

                        {/* Card Guidance */}
                        <div className="p-2.5 rounded-lg bg-secondary/50 text-[11px] space-y-1">
                          {selectedExit === 1 && (
                            <>
                              <p>🚗 <strong>Lane Approach:</strong> Left-hand lane.</p>
                              <p>💡 <strong>Signal Approach:</strong> Indicate <strong>LEFT</strong> before entry.</p>
                              <p>👁️ <strong>Mirror Routine:</strong> Interior mirror + Left door mirror before exiting.</p>
                            </>
                          )}
                          {selectedExit === 2 && (
                            <>
                              <p>🚗 <strong>Lane Approach:</strong> Left lane (or centre if marked).</p>
                              <p>💡 <strong>Signal Approach:</strong> Do <strong>NOT</strong> signal on approach.</p>
                              <p>💡 <strong>Signal Exit:</strong> Signal <strong>LEFT</strong> past exit 1.</p>
                              <p>👁️ <strong>Mirror Routine:</strong> Check mirrors before changing speed or exiting.</p>
                            </>
                          )}
                          {selectedExit === 3 && (
                            <>
                              <p>🚗 <strong>Lane Approach:</strong> Right-hand lane.</p>
                              <p>💡 <strong>Signal Approach:</strong> Indicate <strong>RIGHT</strong> before entry.</p>
                              <p>💡 <strong>Signal Exit:</strong> Signal <strong>LEFT</strong> after passing the exit before yours.</p>
                              <p>👁️ <strong>Mirror Routine:</strong> Interior mirror + Left door mirror + Blind spot check.</p>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Interactive Multiple Choice Quiz Question */}
                    {m.isQuiz && m.quiz && (
                      <div className="mt-3 space-y-1.5 pt-2 border-t border-border/40">
                        <p className="font-semibold text-[11px] text-primary">
                          Select the correct DVSA answer:
                        </p>
                        <div className="grid grid-cols-1 gap-1.5">
                          {m.quiz.options.map((option, idx) => {
                            const isSelected = m.selectedOptionIndex === idx;
                            const isAnswered = m.isAnswered;
                            const isCorrect = idx === m.quiz?.correctIndex;

                            let btnStyle = "bg-background/80 hover:bg-emerald-500/10 border-border text-foreground";
                            if (isAnswered) {
                              if (isCorrect) {
                                btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold";
                              } else if (isSelected) {
                                btnStyle = "bg-red-500/20 border-red-500 text-red-700 dark:text-red-300";
                              } else {
                                btnStyle = "opacity-50 bg-secondary/50 border-transparent text-muted-foreground";
                              }
                            }

                            return (
                              <button
                                key={idx}
                                disabled={isAnswered}
                                onClick={() => handleOptionSelect(m.id, idx, m.quiz!)}
                                className={`w-full text-left p-2 rounded-xl text-[11px] border transition-all flex items-start gap-2 ${btnStyle}`}
                              >
                                <span className="font-mono font-bold text-xs shrink-0 mt-0.5">
                                  [{String.fromCharCode(65 + idx)}]
                                </span>
                                <span className="flex-1">{option}</span>
                                {isAnswered && isCorrect && (
                                  <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Read Aloud Single Message Button */}
                  {speechSupported && m.sender === "ai" && (
                    <button
                      onClick={() => speakText(m.text)}
                      className="text-[10px] text-muted-foreground/70 hover:text-emerald-600 flex items-center gap-1 mt-1 ml-1"
                    >
                      <Volume2 className="h-3 w-3" /> Listen
                    </button>
                  )}

                  {/* Disclaimer & Timestamp */}
                  {m.disclaimer && (
                    <span className="text-[10px] text-muted-foreground mt-1 max-w-[85%] px-1">
                      ℹ️ {m.disclaimer}
                    </span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] font-medium">Checking 2026 Highway Code database...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Pills */}
            <div className="px-3 py-2 border-t border-border/40 bg-secondary/20 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (p.route) {
                      navigate(p.route);
                      setIsOpen(false);
                    } else {
                      handleSend(p.query, p.mode);
                    }
                  }}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-card hover:bg-emerald-500/15 border border-border/60 hover:border-emerald-500/50 text-[11px] font-medium text-foreground transition-colors shrink-0 flex items-center gap-1"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Speech Listening Active Overlay Banner */}
            {isListening && (
              <div className="px-4 py-2 bg-emerald-600 text-white text-xs flex items-center justify-between animate-pulse">
                <span className="flex items-center gap-2">
                  <Mic className="h-4 w-4" /> Listening... Speak your Highway Code question now
                </span>
                <button
                  onClick={toggleListening}
                  className="text-xs font-bold underline hover:opacity-80"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Input Bar */}
            <div className="p-3 bg-card border-t border-border/50 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                {/* Voice Input Button */}
                {recognitionSupported && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={toggleListening}
                    title={isListening ? "Stop listening" : "Speak question"}
                    className={`h-10 w-10 rounded-xl shrink-0 transition-colors ${
                      isListening ? "bg-red-500 text-white border-red-500 animate-pulse" : "hover:text-emerald-600"
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>
                )}

                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a Highway Code rule or 'give me a mock quiz'..."
                  className="h-10 text-xs rounded-xl bg-secondary/40 border-border/60 focus-visible:ring-emerald-500"
                  disabled={loading || isListening}
                />

                <Button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="h-10 w-10 p-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 shadow-md"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
export default AIHighwayCodeTutorWidget;
