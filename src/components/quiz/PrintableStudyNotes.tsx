import { useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Printer, FileText, AlertTriangle, CheckCircle, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { THEORY_TOPICS, TOPIC_ICONS } from "@/data/theory-questions";
import { getQuestionsByTopic, type TheoryQuestion } from "@/data/theory-questions";
import type { TheoryProgress } from "@/hooks/useTheoryProgress";

interface PrintableStudyNotesProps {
  progress: TheoryProgress;
  onBack: () => void;
}

const PrintableStudyNotes = ({ progress, onBack }: PrintableStudyNotesProps) => {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [showNotes, setShowNotes] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const weakTopics = useMemo(() => {
    return THEORY_TOPICS.filter(t => {
      const tp = progress.topics[t];
      return !tp || tp.attempted === 0 || tp.bestScore < 85;
    });
  }, [progress]);

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const selectAllWeak = () => setSelectedTopics([...weakTopics]);
  const selectAll = () => setSelectedTopics([...THEORY_TOPICS]);

  const studyData = useMemo(() => {
    if (!showNotes) return [];
    return selectedTopics.map(topic => {
      const questions = getQuestionsByTopic(topic);
      const tp = progress.topics[topic];

      // Get wrong answer IDs for this topic
      const wrongIds = new Set(progress.wrongAnswers.map(w => w.questionId));

      // Key facts: extract unique explanations grouped, prioritizing missed questions
      const missedQs = questions.filter(q => wrongIds.has(q.id));
      const otherQs = questions.filter(q => !wrongIds.has(q.id));

      // Build concise key facts from explanations
      const keyFacts: { fact: string; missed: boolean }[] = [];
      const seenFacts = new Set<string>();

      const addFacts = (qs: TheoryQuestion[], missed: boolean) => {
        qs.forEach(q => {
          const fact = q.explanation.length > 150 ? q.explanation.slice(0, 147) + "..." : q.explanation;
          if (!seenFacts.has(fact)) {
            seenFacts.add(fact);
            keyFacts.push({ fact, missed });
          }
        });
      };

      addFacts(missedQs, true);
      addFacts(otherQs, false);

      // Sample questions for revision (prioritize missed, max 5 per topic)
      const sampleQs = [...missedQs.slice(0, 3), ...otherQs.slice(0, 2)].slice(0, 5);

      return {
        topic,
        icon: TOPIC_ICONS[topic],
        bestScore: tp?.bestScore ?? 0,
        attempted: tp?.attempted ?? 0,
        totalQuestions: questions.length,
        missedCount: missedQs.length,
        keyFacts: keyFacts.slice(0, 10),
        sampleQuestions: sampleQs,
      };
    });
  }, [showNotes, selectedTopics, progress]);

  const handlePrint = () => {
    window.print();
  };

  if (showNotes && studyData.length > 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        {/* Screen-only controls */}
        <div className="flex items-center gap-3 mb-6 print:hidden">
          <Button variant="ghost" size="icon" onClick={() => setShowNotes(false)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-display text-xl font-bold">Study Notes</h1>
            <p className="text-xs text-muted-foreground">{selectedTopics.length} topics · Ready to print</p>
          </div>
          <Button onClick={handlePrint} size="sm" className="gap-2">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </div>

        {/* Printable content */}
        <div ref={printRef} className="space-y-6 print:space-y-4">
          {/* Print header */}
          <div className="hidden print:block text-center mb-6">
            <h1 className="text-2xl font-bold">Theory Test Revision Notes</h1>
            <p className="text-sm text-gray-500">Generated {new Date().toLocaleDateString("en-GB")}</p>
          </div>

          {studyData.map(data => (
            <div key={data.topic} className="print:break-inside-avoid">
              <Card className="print:shadow-none print:border-gray-300">
                <CardContent className="p-5 print:p-4 space-y-4">
                  {/* Topic header */}
                  <div className="flex items-center gap-3 border-b border-border pb-3 print:border-gray-300">
                    <span className="text-2xl">{data.icon}</span>
                    <div className="flex-1">
                      <h2 className="font-display text-lg font-bold">{data.topic}</h2>
                      <div className="flex gap-3 text-xs text-muted-foreground print:text-gray-500">
                        <span>{data.totalQuestions} questions</span>
                        {data.attempted > 0 && <span>Best: {data.bestScore}%</span>}
                        {data.missedCount > 0 && (
                          <span className="text-destructive print:text-red-600 font-medium">{data.missedCount} missed</span>
                        )}
                      </div>
                    </div>
                    {data.bestScore >= 85 ? (
                      <Badge className="bg-primary/20 text-primary border-0 print:bg-green-100 print:text-green-700">Mastered</Badge>
                    ) : data.attempted > 0 ? (
                      <Badge variant="secondary" className="print:bg-amber-100 print:text-amber-700">In Progress</Badge>
                    ) : (
                      <Badge variant="outline" className="print:border-gray-400 print:text-gray-500">Not Started</Badge>
                    )}
                  </div>

                  {/* Key facts */}
                  {data.keyFacts.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-semibold flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-primary print:text-blue-600" />
                        Key Facts
                      </h3>
                      <ul className="space-y-1">
                        {data.keyFacts.map((kf, i) => (
                          <li key={i} className="text-xs leading-relaxed flex gap-2">
                            {kf.missed ? (
                              <AlertTriangle className="h-3 w-3 text-destructive print:text-red-500 shrink-0 mt-0.5" />
                            ) : (
                              <CheckCircle className="h-3 w-3 text-primary print:text-green-600 shrink-0 mt-0.5" />
                            )}
                            <span className={kf.missed ? "text-foreground font-medium print:text-black" : "text-muted-foreground print:text-gray-600"}>
                              {kf.fact}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Sample revision questions */}
                  {data.sampleQuestions.length > 0 && (
                    <div className="space-y-2 print:break-inside-avoid">
                      <h3 className="text-sm font-semibold flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-primary print:text-blue-600" />
                        Quick Revision Questions
                      </h3>
                      {data.sampleQuestions.map((q, i) => (
                        <div key={q.id} className="rounded-lg bg-secondary/50 print:bg-gray-50 p-3 print:border print:border-gray-200">
                          <p className="text-xs font-medium mb-1.5">Q{i + 1}. {q.question}</p>
                          <div className="grid grid-cols-2 gap-1">
                            {q.options.map((opt, oi) => (
                              <p key={oi} className={`text-[11px] px-2 py-0.5 rounded ${
                                oi === q.correct
                                  ? "bg-primary/10 text-primary font-semibold print:bg-green-100 print:text-green-700"
                                  : "text-muted-foreground print:text-gray-500"
                              }`}>
                                {String.fromCharCode(65 + oi)}. {opt}
                              </p>
                            ))}
                          </div>
                          <p className="text-[10px] text-muted-foreground print:text-gray-500 mt-1 italic">{q.explanation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}

          {/* Print footer */}
          <div className="hidden print:block text-center text-xs text-gray-400 mt-8 pt-4 border-t border-gray-200">
            <p>Visual Drive Theory Test Revision Notes · {new Date().toLocaleDateString("en-GB")}</p>
          </div>
        </div>
      </motion.div>
    );
  }

  // Topic selection screen
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold">Printable Study Notes</h1>
          <p className="text-xs text-muted-foreground">Select topics to generate revision sheets</p>
        </div>
      </div>

      {/* Quick select */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={selectAllWeak} className="text-xs">
          Select Weak Topics ({weakTopics.length})
        </Button>
        <Button variant="outline" size="sm" onClick={selectAll} className="text-xs">
          Select All
        </Button>
        {selectedTopics.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setSelectedTopics([])} className="text-xs">
            Clear
          </Button>
        )}
      </div>

      {/* Topic grid */}
      <div className="grid gap-1.5">
        {THEORY_TOPICS.map(topic => {
          const tp = progress.topics[topic];
          const isWeak = !tp || tp.attempted === 0 || tp.bestScore < 85;
          const isSelected = selectedTopics.includes(topic);

          return (
            <button
              key={topic}
              onClick={() => toggleTopic(topic)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-all ${
                isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
              }`}>
                {isSelected && <CheckCircle className="h-3 w-3 text-primary-foreground" />}
              </div>
              <span className="text-lg">{TOPIC_ICONS[topic]}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{topic}</p>
                <p className="text-[10px] text-muted-foreground">
                  {tp ? `Best: ${tp.bestScore}%` : "Not started"}
                </p>
              </div>
              {isWeak && (
                <Badge variant="outline" className="text-[9px] border-destructive/30 text-destructive">
                  Needs Work
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Generate button */}
      <Button
        onClick={() => setShowNotes(true)}
        disabled={selectedTopics.length === 0}
        className="w-full gap-2"
        size="lg"
      >
        <FileText className="h-4 w-4" />
        Generate Notes ({selectedTopics.length} topics)
      </Button>
    </motion.div>
  );
};

export default PrintableStudyNotes;
