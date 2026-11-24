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
import Index from "./pages/Index";
import PreLaunch from "./pages/PreLaunch";
import FindInstructors from "./pages/FindInstructors";
import HowItWorks from "./pages/HowItWorks";
import Pricing from "./pages/Pricing";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Register from "./pages/Register";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import InstructorProfile from "./pages/InstructorProfile";
import InstructorDashboard from "./pages/InstructorDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import AdminPanel from "./pages/AdminPanel";
import SchoolDashboard from "./pages/SchoolDashboard";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import TestReadinessQuiz from "./pages/TestReadinessQuiz";
import TestCentres from "./pages/TestCentres";
import Forum from "./pages/Forum";
import CompareInstructors from "./pages/CompareInstructors";
import Leaderboard from "./pages/Leaderboard";
import DownloadApp from "./pages/DownloadApp";
import NotFound from "./pages/NotFound";
import Unsubscribe from "./pages/Unsubscribe";
import Referrals from "./pages/Referrals";
import ParentDashboard from "./pages/ParentDashboard";
import AIHighwayCodeTutorWidget from "./components/AIHighwayCodeTutorWidget";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <PlatformBanner />
          <ScrollToTop />
          <Routes>
            {/* Public routes (waitlist removed) */}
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
            <Route path="/test-centres" element={<TestCentres />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/download" element={<DownloadApp />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/instructor/:id" element={<InstructorProfile />} />
            
            <Route path="/referrals" element={
              <ProtectedRoute requiredRole="instructor"><Referrals /></ProtectedRoute>
            } />
            
            <Route path="/instructor-dashboard" element={
              <ProtectedRoute requiredRole="instructor"><InstructorDashboard /></ProtectedRoute>
            } />
            <Route path="/student-dashboard" element={
              <ProtectedRoute requiredRole="student"><StudentDashboard /></ProtectedRoute>
            } />
            <Route path="/parent-dashboard" element={
              <ProtectedRoute requiredRole="parent"><ParentDashboard /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin"><AdminPanel /></ProtectedRoute>
            } />
            <Route path="/school-dashboard" element={
              <ProtectedRoute requiredRole="school_owner"><SchoolDashboard /></ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <AIHighwayCodeTutorWidget />
          <CookieConsent />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
