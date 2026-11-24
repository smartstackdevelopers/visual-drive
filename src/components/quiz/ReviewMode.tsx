import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { RotateCw, ArrowLeft, CheckCircle, XCircle, Brain, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import RoadSign from "@/components/RoadSign";
import { ALL_QUESTIONS, type TheoryQuestion } from "@/data/theory-questions";
import { aiApi } from "@/lib/api-client";

interface ReviewModeProps {
  dueQuestionIds: number[];
  onBack: () => void;
  onAnswer: (questionId: number, correct: boolean) => void;
  onComplete: () => void;
}

const ReviewMode = ({ dueQuestionIds, onBack, onAnswer, onComplete }: ReviewModeProps) => {
  const questions = useMemo(() => {
    return dueQuestionIds
      .map(id => ALL_QUESTIONS.find(q => q.id === id))
      .filter(Boolean) as TheoryQuestion[];
  }, [dueQuestionIds]);

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAskAi = async () => {
    if (!q || selected === null) return;
    setLoadingAi(true);
    try {
      const res = await aiApi.explainMistake({
        questionId: q.id,
        questionText: q.question,
        chosenOption: q.options[selected] || "Unselected",
        correctOption: q.options[q.correct] || "",
        topic: q.topic || "Theory",
      });
      if (res.success && res.data?.explanation) {
        setAiExplanation(res.data.explanation);
      }
    } catch (err: any) {
      setAiExplanation("Could not reach AI Highway Code tutor right now. Please refer to the standard explanation above.");
    } finally {
      setLoadingAi(false);
    }
  };

  if (questions.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Brain className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold">All Caught Up! 🎉</h1>
            <p className="text-muted-foreground">No questions due for review right now. Keep practising and check back later!</p>
            <Button onClick={onBack} variant="outline">Back to Dashboard</Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const q = questions[currentQ];

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    onAnswer(q.id, idx === q.correct);
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setShowResult(false);
      setAiExplanation(null);
    } else {
      onComplete();
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <p className="font-semibold text-sm">Spaced Review 🔄</p>
          <p className="text-xs text-muted-foreground">Review {currentQ + 1} of {questions.length} due</p>
        </div>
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
            <div className="space-y-3">
              <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Explanation: </span>{q.explanation}
              </div>

              {selected !== q.correct && (
                <div className="pt-1">
                  {!aiExplanation ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs gap-1.5 h-8 text-primary border-primary/40 hover:bg-primary/10"
                      disabled={loadingAi}
                      onClick={handleAskAi}
                    >
                      <Brain className="h-3.5 w-3.5" />
                      {loadingAi ? "Consulting AI Highway Code..." : "💡 Ask AI Tutor Why I Was Wrong"}
                    </Button>
                  ) : (
                    <div className="p-3.5 rounded-lg border border-primary/30 bg-primary/5 space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-primary">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Highway Code Breakdown
                      </div>
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">{aiExplanation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      {showResult && (
        <div className="flex justify-end">
          <Button onClick={nextQuestion}>
            {currentQ < questions.length - 1 ? "Next Question" : "Done"}
          </Button>
        </div>
      )}
    </motion.div>
  );
};

export default ReviewMode;
