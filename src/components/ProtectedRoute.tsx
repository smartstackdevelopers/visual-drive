import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "student" | "instructor" | "admin" | "school_owner" | "parent" | "support" | "super_admin";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, role, loading } = useAuth();
  const [allowIncompleteRedirect, setAllowIncompleteRedirect] = useState(false);

  useEffect(() => {
    if (loading || !user || role) {
      setAllowIncompleteRedirect(false);
      return;
    }

    const timer = window.setTimeout(() => setAllowIncompleteRedirect(true), 1500);
    return () => window.clearTimeout(timer);
  }, [loading, user, role]);

  if (loading || (user && !role && !allowIncompleteRedirect)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!role) return <Navigate to="/login?account=incomplete" replace />;

  // Admins, Super Admins & Support staff can access management pages
  if (role === "admin" || role === "super_admin" || role === "support") return <>{children}</>;

  if (requiredRole && role !== requiredRole) {
    if (role === "school_owner") return <Navigate to="/school-dashboard" replace />;
    if (role === "parent") return <Navigate to="/parent-dashboard" replace />;
    if (role === "support") return <Navigate to="/admin" replace />;
    return <Navigate to={role === "instructor" ? "/instructor-dashboard" : "/student-dashboard"} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
