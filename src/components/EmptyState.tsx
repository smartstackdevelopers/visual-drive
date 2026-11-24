import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

const EmptyState = ({ icon, title, description, actionLabel, actionHref, onAction }: EmptyStateProps) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center py-16 px-6 text-center"
  >
    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
      {icon}
    </div>
    <h3 className="font-display text-lg font-bold mb-2">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
    {actionLabel && actionHref && (
      <Button className="rounded-xl" asChild>
        <Link to={actionHref}>{actionLabel}</Link>
      </Button>
    )}
    {actionLabel && onAction && !actionHref && (
      <Button className="rounded-xl" onClick={onAction}>{actionLabel}</Button>
    )}
  </motion.div>
);

export default EmptyState;
