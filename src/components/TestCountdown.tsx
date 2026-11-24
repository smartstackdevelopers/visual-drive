import { useState, useEffect } from "react";
import { CalendarClock, X, Pencil, Lightbulb, Target, BookOpen, Car, CheckCircle2, Trophy, PartyPopper } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { differenceInDays, isPast, parseISO, format } from "date-fns";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";

const getTheoryTips = (daysLeft: number, theoryMastery: number): { icon: any; tip: string; priority: "high" | "medium" | "low" }[] => {
  const tips: { icon: any; tip: string; priority: "high" | "medium" | "low" }[] = [];
  
  if (daysLeft <= 3) {
    tips.push({ icon: BookOpen, tip: "Focus on your weakest categories — review flagged questions", priority: "high" });
    tips.push({ icon: Lightbulb, tip: "Get a good night's sleep and arrive 15 minutes early", priority: "high" });
  } else if (daysLeft <= 7) {
    tips.push({ icon: Target, tip: "Complete at least 2 full mock tests under timed conditions", priority: "high" });
    tips.push({ icon: BookOpen, tip: "Review all hazard perception clips — aim for 44/75+", priority: "medium" });
  } else if (daysLeft <= 14) {
    tips.push({ icon: BookOpen, tip: "Practice one full mock test daily to build exam stamina", priority: "medium" });
    tips.push({ icon: Target, tip: "Focus on road signs and markings — high-frequency questions", priority: "medium" });
  } else {
    tips.push({ icon: BookOpen, tip: "Start reviewing theory topics systematically — one category per day", priority: "low" });
    tips.push({ icon: Lightbulb, tip: "Download the Highway Code app and study during spare moments", priority: "low" });
  }

  if (theoryMastery < 50) {
    tips.push({ icon: Target, tip: "Your theory mastery is below 50% — focus on daily practice", priority: "high" });
  } else if (theoryMastery < 80) {
    tips.push({ icon: CheckCircle2, tip: "Good progress! Push past 80% theory mastery for exam confidence", priority: "medium" });
  }

  return tips;
};

const getDrivingTips = (daysLeft: number): { icon: any; tip: string; priority: "high" | "medium" | "low" }[] => {
  const tips: { icon: any; tip: string; priority: "high" | "medium" | "low" }[] = [];
  
  if (daysLeft <= 3) {
    tips.push({ icon: Car, tip: "Focus on your weak areas — practice manoeuvres you're least confident with", priority: "high" });
    tips.push({ icon: Lightbulb, tip: "Get a good night's sleep before your test and arrive 10 minutes early", priority: "high" });
  } else if (daysLeft <= 7) {
    tips.push({ icon: Target, tip: "Do a mock test in real conditions — same time, same route type", priority: "high" });
    tips.push({ icon: Car, tip: "Practice emergency stops and controlled stops in different conditions", priority: "medium" });
  } else if (daysLeft <= 14) {
    tips.push({ icon: Car, tip: "Practice independent driving — following sat nav and road signs", priority: "medium" });
    tips.push({ icon: Target, tip: "Work on mirror checks — examiners specifically watch for these", priority: "medium" });
  } else if (daysLeft <= 30) {
    tips.push({ icon: Car, tip: "Build up your driving hours — aim for at least 40 hours total", priority: "low" });
    tips.push({ icon: Target, tip: "Practice roundabouts, junctions, and parallel parking weekly", priority: "low" });
  } else {
    tips.push({ icon: Car, tip: "Book regular lessons to maintain consistency and build muscle memory", priority: "low" });
    tips.push({ icon: Lightbulb, tip: "Watch test route videos on YouTube for your local test centre", priority: "low" });
  }

  return tips;
};

const TestCountdown = () => {
  const { progress, saveProgress, loading } = useTheoryProgress();
  const [editing, setEditing] = useState(false);
  const [editingType, setEditingType] = useState<"theory" | "driving">("theory");
  const [dateInput, setDateInput] = useState("");
  const [showTips, setShowTips] = useState(true);

  const theoryPassed = progress.theoryPassed;
  const theoryTestDate = progress.testDate;
  const drivingTestDate = progress.drivingTestDate;

  // The active countdown: if theory is passed, show driving test. Otherwise show theory test.
  const activeTestType = theoryPassed ? "driving" : "theory";
  const activeTestDate = theoryPassed ? drivingTestDate : theoryTestDate;

  const handleSave = () => {
    if (!dateInput) return;
    if (editingType === "theory") {
      saveProgress({ ...progress, testDate: dateInput });
    } else {
      saveProgress({ ...progress, drivingTestDate: dateInput });
    }
    setEditing(false);
  };

  const handleClear = () => {
    if (activeTestType === "theory") {
      saveProgress({ ...progress, testDate: null });
    } else {
      saveProgress({ ...progress, drivingTestDate: null });
    }
    setEditing(false);
  };

  const toggleTheoryPassed = (passed: boolean) => {
    saveProgress({ ...progress, theoryPassed: passed });
  };

  if (loading) return null;

  // Calculate theory mastery from topics
  const topics = progress.topics || {};
  const topicEntries = Object.values(topics);
  const theoryMastery = topicEntries.length > 0
    ? topicEntries.reduce((sum, t) => sum + (t.attempted > 0 ? (t.correct / t.attempted) * 100 : 0), 0) / topicEntries.length
    : 0;

  // No date set and not editing
  if (!activeTestDate && !editing) {
    return (
      <div className="space-y-3">
        {/* Theory pass toggle */}
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${theoryPassed ? "bg-emerald-500/10" : "bg-muted"}`}>
                {theoryPassed ? <Trophy className="h-4 w-4 text-emerald-500" /> : <BookOpen className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div>
                <p className="text-sm font-semibold">Theory Test</p>
                <p className="text-[11px] text-muted-foreground">{theoryPassed ? "Passed ✅" : "Not yet passed"}</p>
              </div>
            </div>
            <Switch checked={theoryPassed} onCheckedChange={toggleTheoryPassed} />
          </CardContent>
        </Card>

        <Card className="border-dashed border-2 border-primary/20 bg-primary/[0.02]">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <CalendarClock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Set Your {theoryPassed ? "Driving" : "Theory"} Test Date</p>
                <p className="text-[11px] text-muted-foreground">Get personalised readiness tips & countdown</p>
              </div>
            </div>
            <Button size="sm" onClick={() => { setEditingType(theoryPassed ? "driving" : "theory"); setEditing(true); }} className="rounded-xl">Set Date</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (editing) {
    return (
      <Card className="border-primary/20">
        <CardContent className="p-5 space-y-3">
          <p className="text-sm font-semibold flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-primary" />
            When is your {editingType === "theory" ? "theory" : "driving"} test?
          </p>
          <Input
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="rounded-xl"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} disabled={!dateInput} className="rounded-xl">Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const date = parseISO(activeTestDate!);
  const isInPast = isPast(date);
  const daysLeft = differenceInDays(date, new Date());
  const tips = !isInPast
    ? (activeTestType === "theory" ? getTheoryTips(daysLeft, theoryMastery) : getDrivingTips(daysLeft))
    : [];

  const urgencyColor = isInPast
    ? "text-muted-foreground"
    : daysLeft <= 7
      ? "text-orange-500"
      : daysLeft <= 14
        ? "text-amber-500"
        : "text-primary";

  const urgencyBg = isInPast
    ? "bg-muted"
    : daysLeft <= 7
      ? "bg-orange-500/10 border-orange-500/20"
      : daysLeft <= 14
        ? "bg-amber-500/5 border-amber-500/20"
        : "bg-primary/5 border-primary/20";

  const testLabel = activeTestType === "theory" ? "Theory Test" : "Driving Test";

  return (
    <div className="space-y-3">
      {/* Theory pass toggle */}
      <Card className="border-border/50">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${theoryPassed ? "bg-emerald-500/10" : "bg-muted"}`}>
              {theoryPassed ? <Trophy className="h-4 w-4 text-emerald-500" /> : <BookOpen className="h-4 w-4 text-muted-foreground" />}
            </div>
            <div>
              <p className="text-sm font-semibold">Theory Test</p>
              <p className="text-[11px] text-muted-foreground">{theoryPassed ? "Passed ✅" : "Not yet passed"}</p>
            </div>
          </div>
          <Switch checked={theoryPassed} onCheckedChange={toggleTheoryPassed} />
        </CardContent>
      </Card>

      {/* Passed celebration banner */}
      {theoryPassed && !drivingTestDate && !editing && (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <PartyPopper className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-emerald-700">Congratulations on passing your theory! 🎉</p>
              <p className="text-[11px] text-muted-foreground">Now set your driving test date to get practical tips.</p>
            </div>
            <Button size="sm" variant="outline" className="rounded-xl shrink-0" onClick={() => { setEditingType("driving"); setDateInput(""); setEditing(true); }}>
              Set Date
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Countdown card */}
      {activeTestDate && (
        <Card className={`${urgencyBg} border`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center ${isInPast ? "bg-muted" : daysLeft <= 7 ? "bg-orange-500/15" : "bg-primary/10"}`}>
                  {isInPast ? (
                    <CalendarClock className="h-6 w-6 text-muted-foreground" />
                  ) : (
                    <div className="text-center">
                      <p className={`text-xl font-black leading-none ${urgencyColor}`}>{daysLeft}</p>
                      <p className={`text-[8px] font-bold uppercase tracking-wider ${urgencyColor}`}>days</p>
                    </div>
                  )}
                </div>
                <div>
                  {isInPast ? (
                    <>
                      <p className="font-semibold text-sm text-muted-foreground">{testLabel} date passed</p>
                      <p className="text-xs text-muted-foreground">{format(date, "EEEE, dd MMMM yyyy")}</p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold text-sm">
                        {daysLeft <= 7 ? `🔥 ${testLabel} this week!` : daysLeft <= 14 ? `📅 ${testLabel} in 2 weeks` : `${testLabel} Countdown`}
                      </p>
                      <p className="text-xs text-muted-foreground">{format(date, "EEEE, dd MMMM yyyy")}</p>
                      {daysLeft <= 7 && !isInPast && (
                        <Badge variant="outline" className="mt-1.5 text-[10px] border-orange-500/30 text-orange-600 bg-orange-500/5">
                          {daysLeft === 0 ? "TODAY!" : daysLeft === 1 ? "TOMORROW!" : `${daysLeft} days left`}
                        </Badge>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setDateInput(activeTestDate!); setEditingType(activeTestType); setEditing(true); }}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={handleClear}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Progress bar */}
            {!isInPast && daysLeft <= 60 && activeTestType === "theory" && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1.5">
                  <span>Readiness</span>
                  <span>{Math.min(100, Math.round(theoryMastery))}% theory mastery</span>
                </div>
                <Progress value={Math.min(100, theoryMastery)} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Readiness Tips */}
      {tips.length > 0 && showTips && !isInPast && (
        <Card className="border-border/40">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                {activeTestType === "theory" ? "Theory" : "Driving"} Readiness Tips
              </p>
              <Button variant="ghost" size="sm" className="h-6 text-[10px] text-muted-foreground" onClick={() => setShowTips(false)}>
                Hide
              </Button>
            </div>
            <div className="space-y-2">
              {tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                    tip.priority === "high" ? "bg-orange-500/10" : tip.priority === "medium" ? "bg-amber-500/10" : "bg-primary/10"
                  }`}>
                    <tip.icon className={`h-3 w-3 ${
                      tip.priority === "high" ? "text-orange-500" : tip.priority === "medium" ? "text-amber-500" : "text-primary"
                    }`} />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tip.tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TestCountdown;
