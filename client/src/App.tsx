import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { useAuth } from "./hooks/useAuth";
import { SplashScreen } from "./components/SplashScreen";
import { useState, useEffect } from "react";
import NotFound from "./pages/not-found";
import Welcome from "./pages/welcome";
import Login from "./pages/login";
import IndividualSignup from "./pages/individual/signup";
import IndividualDashboard from "./pages/individual/dashboard";
import IndividualJobs from "./pages/individual/jobs";
import IndividualApplications from "./pages/individual/applications";
import JobDetail from "./pages/individual/job-detail";
import ProfileView from "./pages/individual/profile-view";
import ProfileSetup from "./pages/individual/profile-setup";
import ManualInput from "./pages/individual/manual-input";
import CompanySignup from "./pages/company/signup";
import CompanyDashboard from "./pages/company/dashboard-firebase";
import JobPosting from "./pages/company/job-posting";
import AIRecommendations from "./pages/company/ai-recommendations";
import JobApplications from "./pages/company/applications/[jobId]";
import Courses from "./pages/courses";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location] = useLocation();
  const [showSplash, setShowSplash] = useState(() => {
    // 세션에서 스플래시 표시 여부 확인
    const hasShownSplash = sessionStorage.getItem('hasShownSplash');
    return !hasShownSplash;
  });

  // 스플래시 완료 핸들러
  const handleSplashComplete = () => {
    sessionStorage.setItem('hasShownSplash', 'true');
    setShowSplash(false);
  };

  // URL이 /dashboard인 경우 스플래시 스킵 (로그인 후 리다이렉트)
  useEffect(() => {
    if (location === '/dashboard') {
      sessionStorage.setItem('hasShownSplash', 'true');
      setShowSplash(false);
    }
  }, [location]);

  // 스플래시 화면 표시 중이면 스플래시 화면만 보여주기
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // 스플래시 화면이 끝난 후 인증 로딩 중이면 간단한 로딩만 표시
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white via-[#FFFEF0] to-white">
        <div className="w-12 h-12 border-4 border-[#F5F5DC] border-t-[#D4B896] rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium text-[#2F3036] mt-4">내일을 향한 새로운 출발</p>
      </div>
    );
  }

  return (
    <Switch>
      {/* Company routes - 항상 접근 가능 */}
      <Route path="/company/dashboard" component={CompanyDashboard} />
      <Route path="/company/signup" component={CompanySignup} />
      <Route path="/company/job-posting" component={JobPosting} />
      <Route path="/company/ai-recommendations" component={AIRecommendations} />
      <Route path="/company/applications/:jobId" component={JobApplications} />
      
      {/* Individual routes - 모든 기능 포함 */}
      <Route path="/individual/signup" component={IndividualSignup} />
      <Route path="/individual/dashboard" component={IndividualDashboard} />
      <Route path="/individual/jobs" component={IndividualJobs} />
      <Route path="/individual/jobs/:jobId" component={JobDetail} />
      <Route path="/individual/applications" component={IndividualApplications} />
      <Route path="/individual/profile-view" component={ProfileView} />
      <Route path="/individual/profile-setup" component={ProfileSetup} />
      <Route path="/individual/manual-input" component={ManualInput} />
      
      {/* Courses route */}
      <Route path="/courses" component={Courses} />
      
      {/* Login route */}
      <Route path="/login" component={Login} />
      
      {/* Root routes */}
      <Route path="/" component={isAuthenticated ? () => {
        // 인증된 사용자는 타입에 따라 대시보드로 이동
        if (user?.userType === 'company') {
          return <CompanyDashboard />;
        }
        return <IndividualDashboard />;
      } : Login} />
      
      <Route path="/dashboard" component={() => {
        // 인증된 사용자는 타입에 따라 대시보드로 이동
        if (user?.userType === 'company') {
          return <CompanyDashboard />;
        }
        return <IndividualDashboard />;
      }} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="font-noto bg-background text-textPrimary overflow-x-hidden">
          <div className="max-w-sm mx-auto bg-white min-h-screen relative">
            <Toaster />
            <Router />
          </div>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
