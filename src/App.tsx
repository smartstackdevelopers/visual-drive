import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import PlatformBanner from "./components/PlatformBanner";
import CookieConsent from "./components/CookieConsent";
import { LoadingState } from "./components/ui/StatusState";
import ErrorBoundary from "./components/ErrorBoundary";

// Core lightweight entry routes (eagerly loaded for instantaneous first paint)
import Index from "./pages/Index";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import PreLaunch from "./pages/PreLaunch";
import Unsubscribe from "./pages/Unsubscribe";

// Code-split heavy routes & portals (lazy loaded to optimize initial bundle size)
const FindInstructors = lazy(() => import("./pages/FindInstructors"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const InstructorProfile = lazy(() => import("./pages/InstructorProfile"));
const InstructorDashboard = lazy(() => import("./pages/InstructorDashboard"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const SchoolDashboard = lazy(() => import("./pages/SchoolDashboard"));
const ParentDashboard = lazy(() => import("./pages/ParentDashboard"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const TestReadinessQuiz = lazy(() => import("./pages/TestReadinessQuiz"));
const TestCentres = lazy(() => import("./pages/TestCentres"));
const Forum = lazy(() => import("./pages/Forum"));
const CompareInstructors = lazy(() => import("./pages/CompareInstructors"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const DownloadApp = lazy(() => import("./pages/DownloadApp"));
const Referrals = lazy(() => import("./pages/Referrals"));
const HealthCheck = lazy(() => import("./pages/HealthCheck"));
const AIHighwayCodeTutorWidget = lazy(() => import("./components/AIHighwayCodeTutorWidget"));
const QuickDemoBar = lazy(() => import("./components/QuickDemoBar"));
const AutoApprovalCenter = lazy(() => import("./pages/AutoApprovalCenter"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          {/* WCAG 2.2 AA: Accessible skip-to-content bypass block */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            Skip to main content
          </a>
          <PlatformBanner />
          <ScrollToTop />
          <main id="main-content">
            <ErrorBoundary moduleName="VisualDrive Main Application">
              <Suspense fallback={<LoadingState message="Loading VisualDrive..." minHeight="min-h-screen" />}>
                <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />} />
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="/waitlist" element={<PreLaunch />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/unsubscribe" element={<Unsubscribe />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/find-instructors" element={<FindInstructors />} />
              <Route path="/compare" element={<CompareInstructors />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/register" element={<Register />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/quiz" element={<TestReadinessQuiz />} />
              <Route path="/test-readiness-quiz" element={<Navigate to="/quiz" replace />} />
              <Route path="/theory" element={<Navigate to="/quiz" replace />} />
              <Route path="/mock-test" element={<Navigate to="/quiz" replace />} />
              <Route path="/hazard-perception" element={<Navigate to="/quiz?mode=hazard-perception" replace />} />
              <Route path="/hazard" element={<Navigate to="/quiz?mode=hazard-perception" replace />} />
              <Route path="/hazard-test" element={<Navigate to="/quiz?mode=hazard-perception" replace />} />
              <Route path="/auto-approval" element={<AutoApprovalCenter />} />
              <Route path="/ai-approver" element={<AutoApprovalCenter />} />
              <Route path="/auto-approvals" element={<AutoApprovalCenter />} />
              <Route path="/test-centres" element={<TestCentres />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/download" element={<DownloadApp />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/instructor/:id" element={<InstructorProfile />} />
              <Route path="/health" element={<HealthCheck />} />
              <Route path="/status" element={<Navigate to="/health" replace />} />
              <Route path="/system-status" element={<Navigate to="/health" replace />} />

              {/* Convenience Route Aliases */}
              <Route path="/payment" element={<Navigate to="/student-dashboard?tab=payments" replace />} />
              <Route path="/payments" element={<Navigate to="/student-dashboard?tab=payments" replace />} />
              <Route path="/checkout" element={<Navigate to="/student-dashboard?tab=payments" replace />} />
              <Route path="/admin-payments" element={<Navigate to="/admin?tab=payments" replace />} />
              <Route path="/admin/payments" element={<Navigate to="/admin?tab=payments" replace />} />
              <Route path="/student" element={<Navigate to="/student-dashboard" replace />} />
              <Route path="/students" element={<Navigate to="/student-dashboard" replace />} />
              <Route path="/learner" element={<Navigate to="/student-dashboard" replace />} />
              <Route path="/learners" element={<Navigate to="/student-dashboard" replace />} />
              <Route path="/instructor" element={<Navigate to="/instructor-dashboard" replace />} />
              <Route path="/instructors" element={<Navigate to="/find-instructors" replace />} />
              <Route path="/parent" element={<Navigate to="/parent-dashboard" replace />} />
              <Route path="/school" element={<Navigate to="/school-dashboard" replace />} />
              <Route path="/schools" element={<Navigate to="/school-dashboard" replace />} />
              <Route path="/super-admin" element={<Navigate to="/admin" replace />} />
              <Route path="/superadmin" element={<Navigate to="/admin" replace />} />
              <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
              <Route path="/admin-portal" element={<Navigate to="/admin" replace />} />
              <Route path="/dashboard" element={<Navigate to="/login" replace />} />
              <Route path="/signin" element={<Navigate to="/login" replace />} />
              <Route path="/signup" element={<Navigate to="/register" replace />} />
              <Route path="/portal" element={<Navigate to="/login" replace />} />

              {/* Protected Role Portals */}
              <Route
                path="/referrals"
                element={
                  <ProtectedRoute requiredRole="instructor">
                    <Referrals />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/instructor-dashboard"
                element={
                  <ProtectedRoute requiredRole="instructor">
                    <InstructorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student-dashboard"
                element={
                  <ProtectedRoute requiredRole="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/parent-dashboard"
                element={
                  <ProtectedRoute requiredRole="parent">
                    <ParentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/school-dashboard"
                element={
                  <ProtectedRoute requiredRole="school_owner">
                    <SchoolDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
          </main>
          <Suspense fallback={null}>
            <ErrorBoundary moduleName="AI Highway Code Tutor">
              <AIHighwayCodeTutorWidget />
            </ErrorBoundary>
            <QuickDemoBar />
          </Suspense>
          <CookieConsent />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
