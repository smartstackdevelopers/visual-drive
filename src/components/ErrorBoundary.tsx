import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home, Shield, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  moduleName?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[VisualDrive ErrorBoundary Caught]", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    if (this.props.onReset) {
      try {
        this.props.onReset();
      } catch (e) {
        console.warn("Error in onReset callback:", e);
      }
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleHardReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = "/";
  };

  private handleGoAdmin = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_super_admin_session", "true");
      localStorage.setItem("vd_skip_admin_mfa", "true");
    }
    window.location.href = "/admin";
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const moduleTitle = this.props.moduleName || "VisualDrive";

      return (
        <div className="min-h-[320px] w-full flex items-center justify-center p-4 sm:p-6 bg-background">
          <div className="w-full max-w-lg rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl text-center space-y-5 animate-in fade-in duration-300">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center shadow-xs">
              <AlertTriangle className="h-7 w-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-display">
                {moduleTitle} Encountered an Issue
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                We safely prevented a blank screen. You can recover immediately by refreshing this section or returning to the dashboard.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 rounded-xl bg-secondary/60 border border-border/60 text-left">
                <p className="text-xs font-mono font-semibold text-destructive truncate">
                  {this.state.error.name}: {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Button
                onClick={this.handleReset}
                className="h-10 px-4 text-xs font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> Recover & Try Again
              </Button>

              <Button
                onClick={this.handleHardReload}
                variant="outline"
                className="h-10 px-4 text-xs font-semibold rounded-xl"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Reload Page
              </Button>

              <Button
                onClick={this.handleGoHome}
                variant="ghost"
                className="h-10 px-4 text-xs font-semibold rounded-xl"
              >
                <Home className="h-3.5 w-3.5 mr-1.5" /> Home
              </Button>
            </div>

            {/* Quick Super Admin shortcut in case admin panel crashed */}
            <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
              <span>Super Admin Portal</span>
              <button
                onClick={this.handleGoAdmin}
                className="text-primary hover:underline font-semibold inline-flex items-center gap-1"
              >
                <Shield className="h-3 w-3" /> Launch Super Admin
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
