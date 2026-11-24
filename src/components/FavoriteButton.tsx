import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface FavoriteButtonProps {
  instructorId: string;
  variant?: "icon" | "button";
  className?: string;
}

const FavoriteButton = ({ instructorId, variant = "icon", className }: FavoriteButtonProps) => {
  const { user, role } = useAuth();
  const { toast } = useToast();
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || role !== "student") return;
    supabase
      .from("favorites")
      .select("id")
      .eq("student_id", user.id)
      .eq("instructor_id", instructorId)
      .then(({ data }) => {
        setIsFavorited((data?.length ?? 0) > 0);
      });
  }, [user, instructorId, role]);

  if (!user || role !== "student") return null;

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    if (isFavorited) {
      await supabase
        .from("favorites")
        .delete()
        .eq("student_id", user.id)
        .eq("instructor_id", instructorId);
      setIsFavorited(false);
      toast({ title: "Removed from favourites" });
    } else {
      await supabase.from("favorites").insert({
        student_id: user.id,
        instructor_id: instructorId,
      });
      setIsFavorited(true);
      toast({ title: "Added to favourites ❤️" });
    }
    setLoading(false);
  };

  if (variant === "button") {
    return (
      <Button variant="outline" size="sm" onClick={toggle} disabled={loading} className={className}>
        <Heart className={`h-4 w-4 mr-1.5 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
        {isFavorited ? "Saved" : "Save"}
      </Button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`p-1.5 rounded-full transition-colors hover:bg-secondary ${className}`}
      title={isFavorited ? "Remove from favourites" : "Add to favourites"}
    >
      <Heart className={`h-4 w-4 transition-colors ${isFavorited ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-400"}`} />
    </button>
  );
};

export default FavoriteButton;
