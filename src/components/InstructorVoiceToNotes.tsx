import { useState, useEffect } from "react";
import { Mic, MicOff, Sparkles, Copy, Check, Save, FileText, Send, User, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface StudentOption {
  user_id: string;
  full_name: string;
}

export const InstructorVoiceToNotes = ({ students }: { students?: StudentOption[] }) => {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [processing, setProcessing] = useState(false);
  const [structuredNotes, setStructuredNotes] = useState<any | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [isApproved, setIsApproved] = useState(false);

  // Web Speech API recognition setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-GB";

    recognition.onresult = (event: any) => {
      let current = "";
      for (let i = 0; i < event.results.length; i++) {
        current += event.results[i][0].transcript + " ";
      }
      setTranscript(current.trim());
    };

    recognition.onerror = (e: any) => {
      console.warn("Speech recognition error:", e);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    if (isRecording) {
      try {
        recognition.start();
      } catch {}
    } else {
      try {
        recognition.stop();
      } catch {}
    }

    return () => {
      try {
        recognition.stop();
      } catch {}
    };
  }, [isRecording]);

  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        title: "Speech recognition not supported in this browser",
        description: "You can type or paste your rough lesson notes in the box below.",
        variant: "destructive",
      });
      return;
    }
    setIsRecording(!isRecording);
  };

  const handleGenerateNotes = async () => {
    if (!transcript.trim()) {
      toast({ title: "Please dictate or type a rough note first", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      const studentName = students?.find((s) => s.user_id === selectedStudentId)?.full_name || "the learner";
      const { data, error } = await supabase.functions.invoke("voice-to-notes", {
        body: {
          transcript: transcript.trim(),
          studentName,
        },
      });

      if (error) throw error;
      setStructuredNotes(data.structuredNotes);
      setIsApproved(false);
      toast({ title: "AI Notes Generated (Draft)", description: "Review and approve before saving or sharing with pupil." });
    } catch (err: any) {
      toast({ title: "Failed to generate AI notes", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveToDatabase = async () => {
    if (!structuredNotes || !selectedStudentId) {
      toast({ title: "Please select a student first", variant: "destructive" });
      return;
    }

    setSavingNote(true);
    try {
      const fullNoteText = `${structuredNotes.summary}\n\nStrengths:\n${structuredNotes.strengths.map((s: string) => `• ${s}`).join("\n")}\n\nAreas for Improvement:\n${structuredNotes.areasForImprovement.map((a: string) => `• ${a}`).join("\n")}\n\nHomework:\n${structuredNotes.homework.map((h: string) => `• ${h}`).join("\n")}`;

      const { data: authData } = await supabase.auth.getUser();
      const instructorId = authData.user?.id;
      if (!instructorId) throw new Error("You must be signed in to save lesson notes.");

      // lesson_notes rows belong to a booking: attach the note to the latest lesson with this student
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .select("id")
        .eq("instructor_id", instructorId)
        .eq("student_id", selectedStudentId)
        .order("booking_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (bookingError) throw bookingError;
      if (!booking) throw new Error("No lesson booking found with this student to attach the notes to.");

      const { error } = await supabase.from("lesson_notes").insert({
        booking_id: booking.id,
        instructor_id: instructorId,
        student_id: selectedStudentId,
        content: fullNoteText,
        areas_for_improvement: structuredNotes.areasForImprovement.join("\n") || null,
        homework: structuredNotes.homework.join("\n") || null,
      });

      if (error) throw error;

      setIsApproved(true);
      toast({ title: "Approved & Published!", description: "Lesson notes verified by instructor and published to student records." });
    } catch (err: any) {
      toast({ title: "Error saving note", description: err.message, variant: "destructive" });
    } finally {
      setSavingNote(false);
    }
  };

  const handleCopySMS = async () => {
    if (!structuredNotes?.learnerParentMessage) return;
    await navigator.clipboard.writeText(structuredNotes.learnerParentMessage);
    setCopiedMessage(true);
    toast({ title: "Message copied!", description: "Paste into WhatsApp, SMS, or email." });
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  return (
    <Card className="rounded-2xl border-border bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> AI Voice-to-Notes (ADI Assistant)
          </CardTitle>
          <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
            Phase 5 AI
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Dictate a 30-second summary after a driving lesson. AI converts it into professional notes, homework, and a parent update.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Student selector */}
        {students && students.length > 0 && (
          <div>
            <label className="text-xs font-semibold mb-1 block text-foreground">Select Learner</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full h-10 px-3 bg-secondary/50 border border-border rounded-xl text-xs text-foreground focus:outline-none"
            >
              <option value="">-- Choose a student --</option>
              {students.map((s) => (
                <option key={s.user_id} value={s.user_id}>
                  {s.full_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Dictation Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground">Lesson Voice Dictation / Rough Notes</label>
            <Button
              type="button"
              variant={isRecording ? "destructive" : "secondary"}
              size="sm"
              onClick={toggleRecording}
              className="h-8 text-xs rounded-xl"
            >
              {isRecording ? (
                <>
                  <MicOff className="h-3.5 w-3.5 mr-1 animate-pulse" /> Recording... (Click to stop)
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 mr-1 text-primary" /> Start Voice Recording
                </>
              )}
            </Button>
          </div>

          <Textarea
            placeholder="e.g. Covered parallel parking and multi-lane roundabouts today. Good clutch control and mirror checks. Needs work on early signaling when exiting roundabouts. Homework: review Highway Code rule 185."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="min-h-[90px] text-xs bg-secondary/30 border-border rounded-xl"
          />
        </div>

        <Button
          onClick={handleGenerateNotes}
          disabled={processing || !transcript.trim()}
          className="w-full h-10 text-xs font-bold rounded-xl"
        >
          {processing ? (
            "Generating AI Structure..."
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 mr-2" /> Convert to Professional Lesson Report
            </>
          )}
        </Button>

        {/* Structured Results */}
        {structuredNotes && (
          <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-3 mt-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-bold text-foreground">AI Generated Report</span>
              <Badge
                variant={isApproved ? "default" : "outline"}
                className={`text-[10px] ${isApproved ? "bg-emerald-600 text-white" : "text-amber-600 border-amber-500/40"}`}
              >
                {isApproved ? "✓ Approved & Published" : "⏳ Draft (Pending Instructor Review)"}
              </Badge>
            </div>
            <div>
              <span className="font-bold text-foreground">Summary:</span>
              <p className="text-muted-foreground mt-0.5">{structuredNotes.summary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200">
                <span className="font-bold block mb-1">Strengths:</span>
                <ul className="list-disc pl-4 space-y-0.5">
                  {structuredNotes.strengths.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200">
                <span className="font-bold block mb-1">Areas to Practice:</span>
                <ul className="list-disc pl-4 space-y-0.5">
                  {structuredNotes.areasForImprovement.map((a: string, i: number) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2">
              <span className="font-bold text-foreground">Homework for Next Lesson:</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5 text-muted-foreground">
                {structuredNotes.homework.map((h: string, i: number) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>

            {/* Parent & Student Update Message */}
            <div className="pt-3 border-t border-border/60">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-foreground">Learner & Parent WhatsApp / SMS Update:</span>
                <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={handleCopySMS}>
                  {copiedMessage ? <Check className="h-3 w-3 text-primary mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
                  {copiedMessage ? "Copied" : "Copy Message"}
                </Button>
              </div>
              <p className="p-2.5 bg-background border border-border/80 rounded-lg text-muted-foreground italic text-[11px]">
                "{structuredNotes.learnerParentMessage}"
              </p>
            </div>

            {selectedStudentId && (
              <div className="pt-2">
                <Button
                  onClick={handleSaveToDatabase}
                  disabled={savingNote}
                  variant="outline"
                  className="w-full text-xs h-9 rounded-xl border-primary/30 text-primary hover:bg-primary/5"
                >
                  <Save className="h-3.5 w-3.5 mr-1.5" /> {isApproved ? "Update Published Record" : "Approve & Publish to Student Records"}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InstructorVoiceToNotes;
