import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Clock } from "lucide-react";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TIME_SLOTS = Array.from({ length: 28 }, (_, i) => {
  const hour = Math.floor(i / 2) + 7; // 07:00 to 20:30
  const min = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, "0")}:${min}`;
});

interface Slot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface InstructorAvailabilityProps {
  instructorId: string;
}

const InstructorAvailability = ({ instructorId }: InstructorAvailabilityProps) => {
  const { toast } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingDay, setAddingDay] = useState<number | null>(null);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("17:00");

  const fetchSlots = async () => {
    const { data } = await supabase
      .from("instructor_availability")
      .select("*")
      .eq("instructor_id", instructorId)
      .order("day_of_week")
      .order("start_time");
    setSlots((data as any[]) || []);
  };

  useEffect(() => {
    fetchSlots();
  }, [instructorId]);

  const addSlot = async () => {
    if (addingDay === null) return;
    if (newStart >= newEnd) {
      toast({ title: "End time must be after start time", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("instructor_availability").insert({
      instructor_id: instructorId,
      day_of_week: addingDay,
      start_time: newStart,
      end_time: newEnd,
      is_available: true,
    } as any);
    if (error) {
      toast({ title: "Error adding slot", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Availability added" });
      setAddingDay(null);
      fetchSlots();
    }
    setLoading(false);
  };

  const toggleSlot = async (slot: Slot) => {
    await supabase
      .from("instructor_availability")
      .update({ is_available: !slot.is_available } as any)
      .eq("id", slot.id);
    fetchSlots();
  };

  const deleteSlot = async (id: string) => {
    await supabase.from("instructor_availability").delete().eq("id", id);
    toast({ title: "Slot removed" });
    fetchSlots();
  };

  const slotsByDay = DAYS.map((day, index) => ({
    day,
    dayIndex: index,
    slots: slots.filter(s => s.day_of_week === index),
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Weekly Availability</h3>
          <p className="text-sm text-muted-foreground">Set the times you're available for lessons each week</p>
        </div>
      </div>

      <div className="space-y-3">
        {slotsByDay.map(({ day, dayIndex, slots: daySlots }) => (
          <Card key={dayIndex}>
            <CardContent className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <p className="font-medium text-sm w-24">{day}</p>
                  <div className="flex flex-wrap gap-2">
                    {daySlots.length === 0 && (
                      <span className="text-xs text-muted-foreground">No slots set</span>
                    )}
                    {daySlots.map(slot => (
                      <div key={slot.id} className="flex items-center gap-1.5">
                        <Badge
                          variant={slot.is_available ? "default" : "secondary"}
                          className="cursor-pointer text-xs"
                          onClick={() => toggleSlot(slot)}
                        >
                          <Clock className="h-3 w-3 mr-1" />
                          {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                        </Badge>
                        <button
                          onClick={() => deleteSlot(slot.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setAddingDay(addingDay === dayIndex ? null : dayIndex); setNewStart("09:00"); setNewEnd("17:00"); }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {addingDay === dayIndex && (
                <div className="flex items-center gap-2 mt-3 pl-28">
                  <Select value={newStart} onValueChange={setNewStart}>
                    <SelectTrigger className="w-28 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <span className="text-muted-foreground text-sm">to</span>
                  <Select value={newEnd} onValueChange={setNewEnd}>
                    <SelectTrigger className="w-28 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={addSlot} disabled={loading}>Add</Button>
                  <Button size="sm" variant="ghost" onClick={() => setAddingDay(null)}>Cancel</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default InstructorAvailability;
