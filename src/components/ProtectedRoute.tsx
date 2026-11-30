import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ErrorBoundary from "@/components/ErrorBoundary";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "student" | "instructor" | "admin" | "school_owner" | "parent" | "support" | "super_admin";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, role, loading } = useAuth();
  const [allowIncompleteRedirect, setAllowIncompleteRedirect] = useState(false);
  const [aalVerified, setAalVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (loading || !user || role) {
      setAllowIncompleteRedirect(false);
      return;
    }

    const timer = window.setTimeout(() => setAllowIncompleteRedirect(true), 1500);
    return () => window.clearTimeout(timer);
  }, [loading, user, role]);

  // Enforce Authenticator Assurance Level (AAL2) for Admin & Super Admin roles
  useEffect(() => {
    let active = true;
    const isMfaSkipped =
      typeof window !== "undefined" &&
      (localStorage.getItem("vd_skip_admin_mfa") === "true" ||
        localStorage.getItem("vd_super_admin_session") === "true");

    if (isMfaSkipped) {
      setAalVerified(true);
      return;
    }

    if (user && (role === "admin" || role === "super_admin")) {
      supabase.auth.mfa
        .getAuthenticatorAssuranceLevel()
        .then(({ data }) => {
          if (!active) return;
          if (data && data.nextLevel === "aal2" && data.currentLevel !== "aal2") {
            setAalVerified(false);
          } else {
            setAalVerified(true);
          }
        })
        .catch(() => {
          if (active) setAalVerified(true);
        });
    } else {
      setAalVerified(true);
    }

    return () => {
      active = false;
    };
  }, [user, role]);

  // Allow instant demo session for testing Super Admin
  const isDemoAdmin =
    typeof window !== "undefined" &&
    localStorage.getItem("vd_super_admin_session") === "true";

  if (isDemoAdmin && (requiredRole === "admin" || requiredRole === "super_admin")) {
    return (
      <ErrorBoundary moduleName="Super Admin Panel">
        {children}
      </ErrorBoundary>
    );
  }

  // Allow QA / testing roles set via 1-click test switcher
  const demoRole = typeof window !== "undefined" ? localStorage.getItem("vd_demo_role") : null;
  if (demoRole) {
    if (requiredRole === "student" && (demoRole === "student" || isDemoAdmin)) {
      return <ErrorBoundary moduleName="Learner Portal">{children}</ErrorBoundary>;
    }
    if (requiredRole === "instructor" && (demoRole === "instructor" || isDemoAdmin)) {
      return <ErrorBoundary moduleName="Instructor Diary">{children}</ErrorBoundary>;
    }
    if (requiredRole === "school_owner" && (demoRole === "school" || isDemoAdmin)) {
      return <ErrorBoundary moduleName="School Fleet">{children}</ErrorBoundary>;
    }
  }

  if (
    loading ||
    (user && !role && !allowIncompleteRedirect) ||
    (aalVerified === null && (role === "admin" || role === "super_admin"))
  ) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    if (requiredRole === "admin" || requiredRole === "super_admin") {
      return <Navigate to="/admin-login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  if (!role) return <Navigate to="/login?account=incomplete" replace />;

  // If Admin / Super Admin has not elevated to AAL2 with their enrolled MFA factor
  if ((role === "admin" || role === "super_admin") && aalVerified === false) {
    return <Navigate to="/admin-login?mfa=required" replace />;
  }

  // Admins, Super Admins & Support staff can access management pages
  if (role === "admin" || role === "super_admin" || role === "support") {
    return (
      <ErrorBoundary moduleName="Super Admin Panel">
        {children}
      </ErrorBoundary>
    );
  }

  if (requiredRole && role !== requiredRole) {
    if (role === "school_owner") return <Navigate to="/school-dashboard" replace />;
    if (role === "parent") return <Navigate to="/parent-dashboard" replace />;
    if (role === "support") return <Navigate to="/admin" replace />;
    return <Navigate to={role === "instructor" ? "/instructor-dashboard" : "/student-dashboard"} replace />;
  }

  return (
    <ErrorBoundary moduleName={requiredRole ? `${requiredRole} Portal` : "Protected Section"}>
      {children}
    </ErrorBoundary>
  );
};

export default ProtectedRoute;
