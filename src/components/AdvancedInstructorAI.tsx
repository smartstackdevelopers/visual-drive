import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sparkles, FileText, CheckCircle2, UserCheck, Mic,
  Sliders, Shield, BookOpen, AlertCircle, Copy, Check, Save, User
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  draftLessonNote,
  parseVoiceTranscriptionToNotes,
  LessonNoteDraft,
  LessonNoteDraftInput,
} from "@/lib/ai-automation-service";

interface PupilOption {
  id: string;
  name: string;
  lessonNumber: number;
  recentWeakness: string;
}

const SAMPLE_PUPILS: PupilOption[] = [
  { id: "p-1", name: "Sarah Jenkins", lessonNumber: 6, recentWeakness: "Roundabout Lane Discipline" },
  { id: "p-2", name: "Liam Cooper", lessonNumber: 12, recentWeakness: "Parallel Parking Observations" },
  { id: "p-3", name: "Amira Patel", lessonNumber: 18, recentWeakness: "Motorway Slip Road Joining" },
];

export const AdvancedInstructorAI: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"prep" | "draft" | "voice">("prep");
  const [selectedPupil, setSelectedPupil] = useState<PupilOption>(SAMPLE_PUPILS[0]);
  const [generating, setGenerating] = useState(false);

  // Lesson Prep State
  const [lessonPlan, setLessonPlan] = useState<any | null>(null);

  // Draft Note State
  const [observations, setObservations] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["Roundabouts", "Mirror Checks"]);
  const [drivingFaults, setDrivingFaults] = useState("2");
  const [seriousFaults, setSeriousFaults] = useState("0");
  const [generatedDraft, setGeneratedDraft] = useState<LessonNoteDraft | null>(null);
  const [isApproved, setIsApproved] = useState(false);

  // Voice to Notes State
  const [voiceDictation, setVoiceDictation] = useState("");
  const [voiceParsedNote, setVoiceParsedNote] = useState<any | null>(null);

  // 1. Generate Lesson Prep
  const handleGeneratePrep = () => {
    setGenerating(true);
    setTimeout(() => {
      setLessonPlan({
        pupilName: selectedPupil.name,
        targetLesson: selectedPupil.lessonNumber + 1,
        primaryObjective: `Consolidation of ${selectedPupil.recentWeakness}`,
        fivePointPlan: [
          `Cockpit drill & briefing on ${selectedPupil.recentWeakness}.`,
          "Slow-speed junction approaches focusing on interior & door mirror timing.",
          "Multi-lane roundabout entry with clear indication routines (Highway Code Rules 185-187).",
          "20 minutes of independent navigation following road signs.",
          "Lesson debrief, DVSA DL25 marking assessment, and parent summary.",
        ],
        safetyAdvisory: "Instructor dual-control readiness advised on high-speed dual carriageway approaches.",
      });
      setGenerating(false);
      toast({ title: "Lesson preparation plan ready! 📋" });
    }, 500);
  };

  // 2. Draft Lesson Note
  const handleGenerateDraftNote = () => {
    setGenerating(true);
    setTimeout(() => {
      const input: LessonNoteDraftInput = {
        instructorId: "adi-current",
        studentId: selectedPupil.id,
        studentName: selectedPupil.name,
        lessonNumber: selectedPupil.lessonNumber,
        topicsCovered: selectedTopics,
        instructorObservations: observations || "Steady improvement in gear timing and general car control.",
        faultsObserved: {
          drivingFaults: Array(Number(drivingFaults)).fill("Signal timing / positioning"),
          seriousFaults: Number(seriousFaults) > 0 ? ["Late observation at major roundabout entry"] : [],
        },
      };

      const draft = draftLessonNote(input);
      setGeneratedDraft(draft);
      setIsApproved(false);
      setGenerating(false);
      toast({ title: "Lesson note drafted! Please review and certify." });
    }, 500);
  };

  // 3. Parse Voice to Note
  const handleParseVoice = () => {
    if (!voiceDictation.trim()) {
      toast({ title: "Please enter or record voice dictation first.", variant: "destructive" });
      return;
    }
    setGenerating(true);
    setTimeout(() => {
      const parsed = parseVoiceTranscriptionToNotes(voiceDictation);
      setVoiceParsedNote(parsed);
      setGenerating(false);
      toast({ title: "Voice notes structured into lesson sections!" });
    }, 500);
  };

  const handleApproveAndSave = () => {
    setIsApproved(true);
    toast({
      title: "Lesson Note Certified & Saved! ✅",
      description: `Note officially approved by instructor for ${selectedPupil.name}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden shadow-sm">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Advanced Instructor AI Assistant</h3>
                <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">
                  ADI Copilot
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI lesson preparation, DL25 fault drafting, voice-to-notes transcription & teaching objectives.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-muted-foreground">Active Pupil:</label>
            <select
              value={selectedPupil.id}
              onChange={(e) => {
                const p = SAMPLE_PUPILS.find((item) => item.id === e.target.value);
                if (p) setSelectedPupil(p);
              }}
              className="text-xs rounded-lg border border-input bg-background px-3 py-1.5 font-semibold"
            >
              {SAMPLE_PUPILS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Lesson {p.lessonNumber})
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="prep" className="text-xs flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            Lesson Prep
          </TabsTrigger>
          <TabsTrigger value="draft" className="text-xs flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Note Drafting
          </TabsTrigger>
          <TabsTrigger value="voice" className="text-xs flex items-center gap-1.5">
            <Mic className="h-3.5 w-3.5" />
            Voice-to-Notes
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: LESSON PREPARATION */}
        <TabsContent value="prep" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>AI Lesson Preparation Suggestions — {selectedPupil.name}</span>
                <Badge variant="outline" className="text-xs">
                  Target: Lesson {selectedPupil.lessonNumber + 1}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Generates a structured teaching plan based on the pupil's last lesson faults and DVSA competencies.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-muted/30 rounded-xl text-xs space-y-1">
                <span className="font-semibold text-foreground">Recent Identified Priority:</span>
                <p className="text-muted-foreground">{selectedPupil.recentWeakness}</p>
              </div>

              {!lessonPlan ? (
                <div className="text-center py-8">
                  <Button
                    size="sm"
                    onClick={handleGeneratePrep}
                    disabled={generating}
                    className="text-xs bg-primary font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    {generating ? "Generating Teaching Objectives..." : "Generate Lesson Preparation Plan"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in-50 duration-200">
                  <div className="border rounded-xl p-4 bg-card/60 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-border/40">
                      <span className="text-xs font-bold text-foreground">Core Teaching Objective</span>
                      <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                        {lessonPlan.primaryObjective}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold uppercase text-muted-foreground">
                        5-Point Structured Teaching Sequence:
                      </span>
                      <ol className="text-xs space-y-1.5 list-decimal list-inside text-muted-foreground">
                        {lessonPlan.fivePointPlan.map((step: string, i: number) => (
                          <li key={i} className="leading-relaxed">
                            <span className="text-foreground">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-400">
                      ⚠️ {lessonPlan.safetyAdvisory}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleGeneratePrep}
                      className="text-xs"
                    >
                      Regenerate Plan
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: NOTE DRAFTING WITH DVSA DL25 */}
        <TabsContent value="draft" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Lesson Note Drafting (DVSA DL25 Framework)</span>
                <Badge variant="outline" className="text-xs text-amber-600 border-amber-500/30">
                  Human Approval Required
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Formulate comprehensive lesson logs, competency levels, and homework drills for the pupil and parents.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Instructor Observations</label>
                  <Textarea
                    placeholder="e.g. Good clutch control today, but approached the major roundabout in wrong lane..."
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    rows={3}
                    className="mt-1 text-xs resize-none"
                  />
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase">Driving Faults (Minors)</label>
                      <Input
                        type="number"
                        min="0"
                        max="15"
                        value={drivingFaults}
                        onChange={(e) => setDrivingFaults(e.target.value)}
                        className="mt-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase">Serious Faults</label>
                      <Input
                        type="number"
                        min="0"
                        max="5"
                        value={seriousFaults}
                        onChange={(e) => setSeriousFaults(e.target.value)}
                        className="mt-1 text-xs"
                      />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleGenerateDraftNote}
                    disabled={generating}
                    className="w-full text-xs bg-primary"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    Draft Note with AI
                  </Button>
                </div>
              </div>

              {/* Generated Draft Note Preview */}
              {generatedDraft && (
                <div className="border rounded-xl p-4 bg-muted/20 space-y-3 animate-in fade-in-50 duration-200">
                  <div className="flex justify-between items-center pb-2 border-b border-border/40">
                    <span className="text-xs font-bold uppercase text-muted-foreground">AI Draft Note Preview</span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        isApproved
                          ? "bg-green-600/10 text-green-600 border-green-600/30"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                      }`}
                    >
                      {isApproved ? "Approved & Certified" : "Draft (Pending ADI Approval)"}
                    </Badge>
                  </div>

                  <div className="text-xs space-y-2">
                    <p className="font-medium text-foreground">{generatedDraft.executiveSummary}</p>
                    <p className="text-muted-foreground">{generatedDraft.faultAnalysis.observations}</p>

                    <div>
                      <span className="font-semibold block text-foreground">Recommended Pupil Homework:</span>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {generatedDraft.recommendedHomework.map((hw, i) => (
                          <li key={i}>{hw}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground italic">
                      {generatedDraft.disclaimer}
                    </span>
                    {!isApproved ? (
                      <Button
                        size="sm"
                        onClick={handleApproveAndSave}
                        className="text-xs bg-primary font-bold shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Approve & Sign Note
                      </Button>
                    ) : (
                      <Badge className="bg-green-600 text-white text-xs">
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        Published to Pupil
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: VOICE-TO-NOTES ENHANCEMENT */}
        <TabsContent value="voice" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Voice-to-Notes Post-Lesson Dictation</span>
                <Badge variant="outline" className="text-xs font-mono">
                  En-GB Audio Model
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Speak naturally about the lesson. The AI will parse observations into structured feedback, strengths, and homework drills.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Voice Transcription / Raw Dictation</label>
                <Textarea
                  placeholder="e.g. Completed 90 minutes with Sarah in Hendon. Clutch control was much better on hill starts, but she struggled with lane discipline on the Apex Corner roundabout..."
                  value={voiceDictation}
                  onChange={(e) => setVoiceDictation(e.target.value)}
                  rows={3}
                  className="mt-1 text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  onClick={handleParseVoice}
                  disabled={generating || !voiceDictation.trim()}
                  className="text-xs bg-primary"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  Parse into Structured Lesson Notes
                </Button>
              </div>

              {voiceParsedNote && (
                <div className="border rounded-xl p-4 bg-card/60 space-y-3 animate-in fade-in-50 duration-200">
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="font-semibold text-primary block">Observations:</span>
                      <p className="text-muted-foreground">{voiceParsedNote.observations}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-emerald-600 block">Demonstrated Strengths:</span>
                      <p className="text-muted-foreground">{voiceParsedNote.strengths}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-amber-600 block">Areas for Improvement:</span>
                      <p className="text-muted-foreground">{voiceParsedNote.improvements}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-foreground block">Assigned Homework:</span>
                      <p className="text-muted-foreground">{voiceParsedNote.homework}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedInstructorAI;
