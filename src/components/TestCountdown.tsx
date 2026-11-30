import { useState } from "react";
import { CalendarClock, Pencil, Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { differenceInDays, isPast, parseISO, format } from "date-fns";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";

const TestCountdown = () => {
  const { progress, saveProgress, loading } = useTheoryProgress();
  const [editing, setEditing] = useState(false);
  const [editingType, setEditingType] = useState<"theory" | "driving">("theory");
  const [dateInput, setDateInput] = useState("");

  const theoryPassed = progress?.theoryPassed ?? false;
  const theoryTestDate = progress?.testDate ?? null;
  const drivingTestDate = progress?.drivingTestDate ?? null;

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

  const toggleTheoryPassed = (passed: boolean) => {
    saveProgress({ ...progress, theoryPassed: passed });
  };

  if (loading) return null;

  let daysLeft = 0;
  let isInPast = false;
  if (activeTestDate) {
    try {
      const parsed = parseISO(activeTestDate);
      isInPast = isPast(parsed);
      daysLeft = Math.max(0, differenceInDays(parsed, new Date()));
    } catch {}
  }

  return (
    <Card className="h-full rounded-2xl border border-border/60 bg-card p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            {theoryPassed ? <Trophy className="h-5 w-5 text-emerald-500" /> : <CalendarClock className="h-5 w-5" />}
          </div>
          <Badge variant={theoryPassed ? "success" : "secondary"} className="text-[10px]">
            {theoryPassed ? "Theory Passed ✅" : "Theory Target"}
          </Badge>
        </div>

        {/* Title & Description */}
        <h3 className="font-display text-base font-bold text-foreground">
          {theoryPassed ? "Driving Practical Test" : "Theory Exam Countdown"}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {activeTestDate
            ? `Target scheduled for ${format(parseISO(activeTestDate), "EEEE, dd MMMM yyyy")}.`
            : "Set your official DVSA test date to get revision tips & countdown."}
        </p>

        {/* Middle Status / Countdown Box */}
        <div className="mt-4 p-3.5 rounded-xl bg-secondary/50 border border-border/40 space-y-3">
          {editing ? (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-foreground">Pick target {editingType} test date:</p>
              <Input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="h-8 text-xs rounded-lg"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave} disabled={!dateInput} className="h-7 text-xs rounded-lg flex-1">
                  Save Target
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="h-7 text-xs">
                  Cancel
                </Button>
              </div>
            </div>
          ) : activeTestDate ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-center bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                  <span className="text-lg font-black text-primary leading-none block">{daysLeft}</span>
                  <span className="text-[8px] font-bold uppercase text-primary tracking-wider">Days</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {isInPast
                      ? "Exam date passed"
                      : daysLeft <= 7
                      ? "🔥 Exam this week!"
                      : daysLeft <= 30
                      ? "📅 Test within a month"
                      : "Target countdown active"}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{format(parseISO(activeTestDate), "dd MMM yyyy")}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
                onClick={() => {
                  setDateInput(activeTestDate);
                  setEditingType(activeTestType);
                  setEditing(true);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-foreground">No test date selected</p>
                <p className="text-[10px] text-muted-foreground">Add your exam date for tips</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs rounded-lg font-medium"
                onClick={() => {
                  setDateInput("");
                  setEditingType(activeTestType);
                  setEditing(true);
                }}
              >
                Set Date
              </Button>
            </div>
          )}

          {/* Theory Test Passed Switch */}
          <div className="flex items-center justify-between pt-2.5 border-t border-border/40 text-xs">
            <span className="text-muted-foreground font-medium">Passed Theory Test?</span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-foreground">{theoryPassed ? "Yes" : "No"}</span>
              <Switch checked={theoryPassed} onCheckedChange={toggleTheoryPassed} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action Button */}
      <Button
        size="sm"
        variant="outline"
        className="mt-4 rounded-xl text-xs w-full font-semibold"
        onClick={() => {
          if (editing) {
            setEditing(false);
          } else {
            setDateInput(activeTestDate || "");
            setEditingType(activeTestType);
            setEditing(true);
          }
        }}
      >
        <CalendarClock className="h-3.5 w-3.5 mr-1.5 text-primary" />
        {activeTestDate ? "Update Target Date" : "Set Target Exam Date"}
      </Button>
    </Card>
  );
};

export default TestCountdown;
