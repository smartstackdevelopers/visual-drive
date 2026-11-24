import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, ArrowLeft, CheckCircle, XCircle, Trophy, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import RoadSign from "@/components/RoadSign";
import { getRandomQuestions, type TheoryQuestion } from "@/data/theory-questions";

interface DailyChallengeProps {
  onBack: () => void;
  onComplete: (score: number, total: number) => void;
  alreadyCompleted: boolean;
  lastScore?: { score: number; total: number };
}

const DAILY_COUNT = 10;

const DailyChallenge = ({ onBack, onComplete, alreadyCompleted, lastScore }: DailyChallengeProps) => {
  // Use today's date as seed for consistent daily questions
  const [questions] = useState<TheoryQuestion[]>(() => {
    const today = new Date().toISOString().split("T")[0];
    const seed = today.split("-").reduce((a, b) => a + parseInt(b), 0);
    const all = getRandomQuestions(DAILY_COUNT);
    return all;
  });
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [finished, setFinished] = useState(false);

  if (alreadyCompleted) {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Calendar className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold">Daily Challenge Complete ✅</h1>
            {lastScore && (
              <p className="text-4xl font-display font-bold text-primary">{lastScore.score}/{lastScore.total}</p>
            )}
            <p className="text-muted-foreground">Come back tomorrow for a new set of questions!</p>
            <Button onClick={onBack} variant="outline">Back to Dashboard</Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const score = answers.reduce((acc, ans, i) => acc + (ans === questions[i]?.correct ? 1 : 0), 0);
  const q = questions[currentQ];

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    setAnswers([...answers, idx]);
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setFinished(true);
      const finalScore = answers.reduce((acc, ans, i) => acc + (ans === questions[i]?.correct ? 1 : 0), 0) + (selected === q.correct ? 1 : 0);
      onComplete(finalScore, questions.length);
    }
  };

  if (finished) {
    const finalScore = answers.reduce((acc, ans, i) => acc + (ans === questions[i]?.correct ? 1 : 0), 0);
    const pct = Math.round((finalScore / questions.length) * 100);
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <div className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${pct >= 80 ? "bg-primary/10" : "bg-destructive/10"}`}>
              <Trophy className={`h-10 w-10 ${pct >= 80 ? "text-primary" : "text-destructive"}`} />
            </div>
            <h1 className="font-display text-2xl font-bold">{pct >= 80 ? "Great Job! 🎉" : "Keep Practising!"}</h1>
            <p className="text-4xl font-display font-bold text-primary">{finalScore}/{questions.length}</p>
            <p className="text-muted-foreground">Come back tomorrow for another challenge!</p>
            <Button onClick={onBack} variant="outline">Back to Dashboard</Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <p className="font-semibold text-sm">Daily Challenge 📅</p>
          <p className="text-xs text-muted-foreground">Question {currentQ + 1} of {questions.length}</p>
        </div>
        <span className="text-xs text-muted-foreground font-medium">{Math.round(((currentQ + 1) / questions.length) * 100)}%</span>
      </div>
      <Progress value={((currentQ + 1) / questions.length) * 100} className="h-1.5" />

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          {q.signKey && (
            <div className="flex justify-center py-2">
              <RoadSign signKey={q.signKey} size={100} />
            </div>
          )}
          <h2 className="font-display text-lg sm:text-xl font-semibold">{q.question}</h2>
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              let cls = "rounded-lg border border-border p-3.5 text-sm cursor-pointer transition-all hover:border-primary/50";
              if (showResult) {
                if (i === q.correct) cls = "rounded-lg border-2 border-primary bg-primary/10 p-3.5 text-sm";
                else if (i === selected && i !== q.correct) cls = "rounded-lg border-2 border-destructive bg-destructive/10 p-3.5 text-sm";
                else cls = "rounded-lg border border-border p-3.5 text-sm opacity-50";
              }
              return (
                <button key={i} onClick={() => handleSelect(i)} className={`${cls} w-full text-left flex items-center gap-3`} disabled={showResult}>
                  <span className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {showResult && i === q.correct && <CheckCircle className="h-4 w-4 text-primary shrink-0" />}
                  {showResult && i === selected && i !== q.correct && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                </button>
              );
            })}
          </div>
          {showResult && (
            <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Explanation: </span>{q.explanation}
            </div>
          )}
        </CardContent>
      </Card>
      {showResult && (
        <div className="flex justify-end">
          <Button onClick={nextQuestion}>
            {currentQ < questions.length - 1 ? "Next Question" : "See Results"}
          </Button>
        </div>
      )}
    </motion.div>
  );
};

export default DailyChallenge;
