import { ShieldCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface VerifiedBadgeProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const VerifiedBadge = ({ size = "md", className = "" }: VerifiedBadgeProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <span className={`inline-flex items-center ${className}`}>
        <ShieldCheck className={`${sizes[size]} text-primary fill-primary/20`} />
      </span>
    </TooltipTrigger>
    <TooltipContent>
      <p className="text-xs">Verified instructor — identity and documents confirmed</p>
    </TooltipContent>
  </Tooltip>
);

export default VerifiedBadge;
