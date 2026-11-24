import { useState, useMemo } from "react";
import { ArrowLeft, Flag, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import RoadSign from "@/components/RoadSign";
import { ALL_QUESTIONS, TOPIC_ICONS } from "@/data/theory-questions";
import type { FlaggedQuestion } from "@/hooks/useTheoryProgress";

interface FlaggedQuestionsProps {
  flaggedQuestions: FlaggedQuestion[];
  onBack: () => void;
  onRemoveFlag: (questionId: number) => void;
}

const FlaggedQuestions = ({ flaggedQuestions, onBack, onRemoveFlag }: FlaggedQuestionsProps) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const questions = useMemo(() =>
    flaggedQuestions
      .map(fq => {
        const q = ALL_QUESTIONS.find(aq => aq.id === fq.questionId);
        return q ? { ...fq, question: q } : null;
      })
      .filter(Boolean) as (FlaggedQuestion & { question: typeof ALL_QUESTIONS[0] })[],
  [flaggedQuestions]);

  const handleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
    setShowAnswer(false);
    setSelectedAnswer(null);
  };

  const handleSelect = (idx: number) => {
    if (showAnswer) return;
    setSelectedAnswer(idx);
    setShowAnswer(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="h-5 w-5" /></Button>
        <div>
          <h1 className="font-display text-xl font-bold">Flagged Questions</h1>
          <p className="text-xs text-muted-foreground">{questions.length} questions you want to revisit</p>
        </div>
      </div>

      {questions.length === 0 ? (
        <Card><CardContent className="p-8 text-center">
          <Flag className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-semibold">No flagged questions</p>
          <p className="text-sm text-muted-foreground mt-1">During quizzes, flag questions you guessed on to revisit them here later.</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          {questions.map(({ questionId, reason, question: q }) => (
            <Card key={questionId} className="overflow-hidden">
              <button
                onClick={() => handleExpand(questionId)}
                className="w-full text-left p-3.5 flex items-center gap-3 hover:bg-secondary/30 transition-colors"
              >
                <span className="text-base">{TOPIC_ICONS[q.topic]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{q.question}</p>
                  <p className="text-[10px] text-muted-foreground">{q.topic}</p>
                </div>
                <Badge variant="outline" className="text-[9px] shrink-0 border-amber-400 text-amber-600">
                  {reason === "guessed" ? "Guessed" : "Unsure"}
                </Badge>
              </button>

              {expandedId === questionId && (
                <CardContent className="pt-0 px-3.5 pb-3.5 space-y-3 border-t">
                  {q.signKey && (
                    <div className="flex justify-center py-2">
                      <RoadSign signKey={q.signKey} size={80} />
                    </div>
                  )}
                  <p className="text-sm font-medium">{q.question}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, i) => {
                      let cls = "rounded-lg border border-border p-2.5 text-xs cursor-pointer transition-all hover:border-primary/50";
                      if (showAnswer) {
                        if (i === q.correct) cls = "rounded-lg border-2 border-primary bg-primary/10 p-2.5 text-xs";
                        else if (i === selectedAnswer && i !== q.correct) cls = "rounded-lg border-2 border-destructive bg-destructive/10 p-2.5 text-xs";
                        else cls = "rounded-lg border border-border p-2.5 text-xs opacity-50";
                      }
                      return (
                        <button key={i} onClick={() => handleSelect(i)} className={`${cls} w-full text-left flex items-center gap-2`} disabled={showAnswer}>
                          <span className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold shrink-0">{String.fromCharCode(65 + i)}</span>
                          <span className="flex-1">{opt}</span>
                          {showAnswer && i === q.correct && <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />}
                          {showAnswer && i === selectedAnswer && i !== q.correct && <XCircle className="h-3.5 w-3.5 text-destructive shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {showAnswer && (
                    <div className="rounded-lg bg-secondary/60 p-2.5 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Explanation: </span>{q.explanation}
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-muted-foreground hover:text-destructive gap-1.5"
                    onClick={() => onRemoveFlag(questionId)}
                  >
                    <Trash2 className="h-3 w-3" /> Remove Flag
                  </Button>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FlaggedQuestions;
