import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Zap, ArrowLeft, CheckCircle, XCircle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import RoadSign from "@/components/RoadSign";
import { getRandomQuestions, type TheoryQuestion } from "@/data/theory-questions";

interface SpeedRoundProps {
  onBack: () => void;
  onComplete: (correct: number, total: number) => void;
}

const DURATION = 60; // seconds

const SpeedRound = ({ onBack, onComplete }: SpeedRoundProps) => {
  const [questions] = useState<TheoryQuestion[]>(() => getRandomQuestions(100));
  const [currentQ, setCurrentQ] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [finished, setFinished] = useState(false);
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);

  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [finished]);

  useEffect(() => {
    if (finished) {
      onComplete(correct, currentQ);
    }
  }, [finished]);

  const handleSelect = useCallback((idx: number) => {
    if (finished) return;
    const q = questions[currentQ];
    const isCorrect = idx === q.correct;
    if (isCorrect) setCorrect(c => c + 1);
    setFlash(isCorrect ? "correct" : "wrong");
    setTimeout(() => {
      setFlash(null);
      if (currentQ + 1 >= questions.length) {
        setFinished(true);
      } else {
        setCurrentQ(c => c + 1);
      }
    }, 300);
  }, [currentQ, finished, questions]);

  if (finished) {
    const pct = currentQ > 0 ? Math.round((correct / currentQ) * 100) : 0;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Zap className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold">Speed Round Complete!</h1>
            <p className="text-4xl font-display font-bold text-primary">{correct}</p>
            <p className="text-muted-foreground">correct out of {currentQ} attempted ({pct}% accuracy)</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={onBack} variant="outline">Back to Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const q = questions[currentQ];
  const timePct = (timeLeft / DURATION) * 100;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <p className="font-semibold text-sm">Speed Round ⚡</p>
          <p className="text-xs text-muted-foreground">{correct} correct · {currentQ} answered</p>
        </div>
        <div className={`text-2xl font-mono font-bold ${timeLeft <= 10 ? "text-destructive animate-pulse" : "text-primary"}`}>
          {timeLeft}s
        </div>
      </div>

      <Progress value={timePct} className={`h-2 ${timeLeft <= 10 ? "[&>div]:bg-destructive" : ""}`} />

      <Card className={`border-2 transition-colors ${flash === "correct" ? "border-primary bg-primary/5" : flash === "wrong" ? "border-destructive bg-destructive/5" : "border-border"}`}>
        <CardContent className="p-5 space-y-4">
          {q.signKey && (
            <div className="flex justify-center py-1">
              <RoadSign signKey={q.signKey} size={80} />
            </div>
          )}
          <h2 className="font-display text-base sm:text-lg font-semibold">{q.question}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                className="rounded-lg border border-border p-3 text-sm cursor-pointer transition-all hover:border-primary/50 hover:bg-primary/5 text-left flex items-center gap-2"
              >
                <span className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SpeedRound;
