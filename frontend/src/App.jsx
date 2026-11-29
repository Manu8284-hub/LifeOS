import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import Skeleton from './components/ui/Skeleton';

// ─── Lazy-load all pages for optimal code splitting ──────────────────────────
const LandingPage      = lazy(() => import('./pages/LandingPage'));
const AuthPage         = lazy(() => import('./pages/AuthPage'));
const OnboardingPage   = lazy(() => import('./pages/OnboardingPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const DailyLogPage     = lazy(() => import('./pages/DailyLogPage'));
const AnalyticsPage    = lazy(() => import('./pages/AnalyticsPage'));
const GoalsPage        = lazy(() => import('./pages/GoalsPage'));
const AICoachPage      = lazy(() => import('./pages/AICoachPage'));
const DailyPlanPage    = lazy(() => import('./pages/DailyPlanPage'));
const FutureYouPage    = lazy(() => import('./pages/FutureYouPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const SettingsPage     = lazy(() => import('./pages/SettingsPage'));
const StudyPage        = lazy(() => import('./pages/StudyPage'));
const CodingPage       = lazy(() => import('./pages/CodingPage'));
const SleepPage        = lazy(() => import('./pages/SleepPage'));
const ExpensesPage     = lazy(() => import('./pages/ExpensesPage'));
const ScreenTimePage   = lazy(() => import('./pages/ScreenTimePage'));
const FitnessPage      = lazy(() => import('./pages/FitnessPage'));

// ─── Full-page skeleton for suspense fallback ─────────────────────────────
function PageLoadingFallback() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <Skeleton className="h-8 w-64 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-3xl" />
    </div>
  );
}

// ─── Protected route wrapper ──────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  return children;
}

// ─── App shell with all protected routes ──────────────────────────────────
function AppWithShell() {
  return (
    <AppShell>
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          <Route path="/"               element={<DashboardPage />} />
          <Route path="/dashboard"      element={<DashboardPage />} />
          <Route path="/study"          element={<StudyPage />} />
          <Route path="/coding"         element={<CodingPage />} />
          <Route path="/sleep"          element={<SleepPage />} />
          <Route path="/expenses"       element={<ExpensesPage />} />
          <Route path="/screen-time"    element={<ScreenTimePage />} />
          <Route path="/fitness"        element={<FitnessPage />} />
          <Route path="/daily-log"      element={<DailyLogPage />} />
          <Route path="/analytics"      element={<AnalyticsPage />} />
          <Route path="/goals"          element={<GoalsPage />} />
          <Route path="/ai-coach"       element={<AICoachPage />} />
          <Route path="/daily-plan"     element={<DailyPlanPage />} />
          <Route path="/future-you"     element={<FutureYouPage />} />
          <Route path="/achievements"   element={<AchievementsPage />} />
          <Route path="/settings"       element={<SettingsPage />} />
          {/* Fallback: redirect unknown protected routes to dashboard */}
          <Route path="*"              element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/landing"
          element={<LandingPage />}
        />
        <Route
          path="/auth"
          element={
            isAuthenticated
              ? <Navigate to="/" replace />
              : <AuthPage />
          }
        />
        {/* Legacy /login redirect */}
        <Route path="/login" element={<Navigate to="/auth" replace />} />

        {/* Onboarding: shown once after register if no dailyStudyTarget */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* All authenticated app routes served under AppShell */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppWithShell />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
