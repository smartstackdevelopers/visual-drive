import React, { ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * 1. LoadingState Component
 */
export interface LoadingStateProps {
  message?: string;
  subtext?: string;
  className?: string;
  minHeight?: string;
}

export function LoadingState({
  message = "Loading...",
  subtext,
  className,
  minHeight = "min-h-[220px]",
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center",
        minHeight,
        className
      )}
    >
      <div className="relative mb-4 flex items-center justify-center">
        <div className="absolute h-12 w-12 rounded-full border-2 border-primary/20 animate-ping" />
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      </div>
      <p className="font-display text-sm font-semibold text-foreground tracking-tight">
        {message}
      </p>
      {subtext && (
        <p className="mt-1 text-xs text-muted-foreground max-w-sm">{subtext}</p>
      )}
    </div>
  );
}

/**
 * 2. ErrorState Component
 */
export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "An error occurred while loading this section. Please try again.",
  onRetry,
  actionLabel,
  actionHref,
  className,
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/[0.03] p-8 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h4 className="font-display text-base font-bold text-foreground tracking-tight">
        {title}
      </h4>
      <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
        {message}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            className="rounded-xl border-destructive/30 hover:bg-destructive/10 text-destructive gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        )}
        {actionLabel && actionHref && (
          <Button size="sm" asChild className="rounded-xl">
            <Link to={actionHref}>{actionLabel}</Link>
          </Button>
        )}
      </div>
    </motion.div>
  );
}

/**
 * 3. EmptyState Component
 */
export interface StatusEmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyStateView({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: StatusEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-col items-center justify-center py-12 px-6 text-center rounded-2xl border border-dashed border-border/70 bg-card/50",
        className
      )}
    >
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-xs">
          {icon}
        </div>
      )}
      <h4 className="font-display text-base font-bold text-foreground tracking-tight">
        {title}
      </h4>
      <p className="mt-1.5 max-w-sm text-xs text-muted-foreground leading-relaxed">
        {description}
      </p>
      {(actionLabel && (actionHref || onAction)) && (
        <div className="mt-5">
          {actionHref ? (
            <Button size="sm" className="rounded-xl" asChild>
              <Link to={actionHref}>{actionLabel}</Link>
            </Button>
          ) : (
            <Button size="sm" className="rounded-xl" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}

/**
 * 4. SuccessState Component
 */
export interface SuccessStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function SuccessState({
  title,
  message,
  actionLabel = "Continue",
  actionHref,
  onAction,
  className,
}: SuccessStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/20 p-8 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h4 className="font-display text-base font-bold text-foreground tracking-tight">
        {title}
      </h4>
      <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
        {message}
      </p>
      {(actionLabel && (actionHref || onAction)) && (
        <div className="mt-5">
          {actionHref ? (
            <Button size="sm" variant="success" className="rounded-xl" asChild>
              <Link to={actionHref}>{actionLabel}</Link>
            </Button>
          ) : (
            <Button size="sm" variant="success" className="rounded-xl" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}
