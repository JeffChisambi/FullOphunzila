import { lazy, Suspense, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { OnboardingProvider } from "@/contexts/OnboardingContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import GuestRoute from "@/components/auth/GuestRoute";
import AdminRoute from "@/components/auth/AdminRoute";
import { PageLoader } from "@/components/ui/PageLoader";
import DashboardLayoutWrapper from "@/components/dashboard/DashboardLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";


/* -- Lazy page imports — each page becomes its own JS chunk -- */
const Index         = lazy(() => import("./pages/Index"));
const Dashboard     = lazy(() => import("./pages/Dashboard"));
const Courses       = lazy(() => import("./pages/Courses"));
const Progress      = lazy(() => import("./pages/Progress"));
const AiTutor       = lazy(() => import("./pages/AiTutor"));
const Quizzes       = lazy(() => import("./pages/Quizzes"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Profile       = lazy(() => import("./pages/Profile"));
const Settings      = lazy(() => import("./pages/Settings"));
const Payments      = lazy(() => import("./pages/Payments"));
const Experiments   = lazy(() => import("./pages/Experiments"));
const Login         = lazy(() => import("./pages/Login"));
const SignUp        = lazy(() => import("./pages/SignUp"));
const Lesson        = lazy(() => import("./pages/Lesson"));
const Schedule      = lazy(() => import("./pages/Schedule"));
const Onboarding    = lazy(() => import("./pages/Onboarding"));
const NotFound      = lazy(() => import("./pages/NotFound"));

/* -- Discussions pages -- */
const DiscussionsHub         = lazy(() => import("./pages/discussions/DiscussionsHub"));
const CreateDiscussion       = lazy(() => import("./pages/discussions/CreateDiscussion"));
const GroupDashboard         = lazy(() => import("./pages/discussions/GroupDashboard"));
const SubtopicView           = lazy(() => import("./pages/discussions/SubtopicView"));
const QuestionDiscussionView = lazy(() => import("./pages/discussions/QuestionDiscussionView"));

/* -- Experiment pages — each lab is its own chunk -- */
const DensityExperiment         = lazy(() => import("./pages/experiments/DensityExperiment"));
const CellDivisionExperiment    = lazy(() => import("./pages/experiments/CellDivisionExperiment"));
const AtomicStructureExperiment = lazy(() => import("./pages/experiments/AtomicStructureExperiment"));
const PendulumExperiment        = lazy(() => import("./pages/experiments/PendulumExperiment"));
const PressureExperiment        = lazy(() => import("./pages/experiments/PressureExperiment"));
const CircuitExperiment         = lazy(() => import("./pages/experiments/CircuitExperiment"));
const RefractionExperiment      = lazy(() => import("./pages/experiments/RefractionExperiment"));
const ThermalExperiment         = lazy(() => import("./pages/experiments/ThermalExperiment"));
const LensExperiment            = lazy(() => import("./pages/experiments/LensExperiment"));
const StarchExperiment          = lazy(() => import("./pages/experiments/StarchExperiment"));
const PhotosynthesisExperiment  = lazy(() => import("./pages/experiments/PhotosynthesisExperiment"));
const TitrationExperiment       = lazy(() => import("./pages/experiments/TitrationExperiment"));
const ElectrolysisExperiment    = lazy(() => import("./pages/experiments/ElectrolysisExperiment"));
const SoilTextureExperiment     = lazy(() => import("./pages/experiments/SoilTextureExperiment"));
const MetalsAcidsExperiment     = lazy(() => import("./pages/experiments/MetalsAcidsExperiment"));
const OsmosisExperiment         = lazy(() => import("./pages/experiments/OsmosisExperiment"));
const OxygenExperiment          = lazy(() => import("./pages/experiments/OxygenExperiment"));
const DiodeExperiment           = lazy(() => import("./pages/experiments/DiodeExperiment"));
const RelativeDensityExperiment = lazy(() => import("./pages/experiments/RelativeDensityExperiment"));
const TransformerExperiment     = lazy(() => import("./pages/experiments/TransformerExperiment"));
const SpeedExperiment           = lazy(() => import("./pages/experiments/SpeedExperiment"));
const AccelerationExperiment    = lazy(() => import("./pages/experiments/AccelerationExperiment"));
const NewtonsSecondLawExperiment  = lazy(() => import("./pages/experiments/NewtonsSecondLawExperiment"));
const FrictionExperiment          = lazy(() => import("./pages/experiments/FrictionExperiment"));
const CenterOfGravityExperiment   = lazy(() => import("./pages/experiments/CenterOfGravityExperiment"));
const StabilityExperiment         = lazy(() => import("./pages/experiments/StabilityExperiment"));
const MomentsExperiment           = lazy(() => import("./pages/experiments/MomentsExperiment"));
const LiquidExpansionExperiment   = lazy(() => import("./pages/experiments/LiquidExpansionExperiment"));
const TransistorExperiment        = lazy(() => import("./pages/experiments/TransistorExperiment"));

/* Admin — loaded only when an admin navigates to /admin/* */
const AdminDashboard     = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminLevels        = lazy(() => import("./pages/admin/AdminLevels"));
const AdminSubjects      = lazy(() => import("./pages/admin/AdminSubjects"));
const AdminLessons       = lazy(() => import("./pages/admin/AdminLessons"));
const AdminLessonBuilder      = lazy(() => import("./pages/admin/AdminLessonBuilder"));
const AdminEliteLessonBuilder = lazy(() => import("./pages/admin/AdminEliteLessonBuilder"));
const AdminQuizzes            = lazy(() => import("./pages/admin/AdminQuizzes"));
const AdminStudents      = lazy(() => import("./pages/admin/AdminStudents"));
const AdminPayments      = lazy(() => import("./pages/admin/AdminPayments"));
const AdminNotifications = lazy(() => import("./pages/admin/AdminNotifications"));
const AdminExperiments   = lazy(() => import("./pages/admin/AdminExperiments"));

/* -- QueryClient — sensible caching defaults -- */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:            5 * 60 * 1000,  // treat data fresh for 5 min
      gcTime:               10 * 60 * 1000, // keep unused data in cache 10 min
      retry:                1,              // one retry on failure
      refetchOnWindowFocus: false,          // don't refetch on tab-switch
    },
  },
});

/* Helper: wrap a lazy component in Suspense + ErrorBoundary */
function Lazy({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <NotificationsProvider>
              <OnboardingProvider>
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Lazy><Index /></Lazy>} />

                  {/* Guest-only */}
                  <Route path="/login"  element={<Lazy><GuestRoute><Login /></GuestRoute></Lazy>} />
                  <Route path="/signup" element={<Lazy><GuestRoute><SignUp /></GuestRoute></Lazy>} />

                  {/* Onboarding */}
                  <Route path="/onboarding" element={<ProtectedRoute skipOnboardingCheck><Lazy><Onboarding /></Lazy></ProtectedRoute>} />

                  {/* Student routes — wrapped in persistent layout */}
                  <Route element={<ProtectedRoute><DashboardLayoutWrapper /></ProtectedRoute>}>
                    <Route path="/dashboard"        element={<Lazy><Dashboard /></Lazy>} />
                    <Route path="/courses"          element={<Lazy><Courses /></Lazy>} />
                    <Route path="/progress"         element={<Lazy><Progress /></Lazy>} />
                    <Route path="/ai-tutor"         element={<Lazy><AiTutor /></Lazy>} />
                    <Route path="/quizzes"          element={<Lazy><Quizzes /></Lazy>} />
                    <Route path="/notifications"    element={<Lazy><Notifications /></Lazy>} />
                    <Route path="/profile"          element={<Lazy><Profile /></Lazy>} />
                    <Route path="/settings"         element={<Lazy><Settings /></Lazy>} />
                    <Route path="/payments"         element={<Lazy><Payments /></Lazy>} />
                    <Route path="/experiments"      element={<Lazy><Experiments /></Lazy>} />

                    {/* Discussions routes */}
                    <Route path="/discussions"                     element={<Lazy><DiscussionsHub /></Lazy>} />
                    <Route path="/discussions/new"                  element={<Lazy><CreateDiscussion /></Lazy>} />
                    <Route path="/discussions/:id"                  element={<Lazy><GroupDashboard /></Lazy>} />
                    <Route path="/discussions/:id/subtopic/:subId"  element={<Lazy><SubtopicView /></Lazy>} />
                    <Route path="/discussions/:id/question/:qId"    element={<Lazy><QuestionDiscussionView /></Lazy>} />

                    <Route path="/lesson/:lessonId" element={<Lazy><Lesson /></Lazy>} />
                    <Route path="/schedule"         element={<Lazy><Schedule /></Lazy>} />
                  </Route>

                  {/*
                   * Virtual Lab — individual experiment routes are intentionally placed
                   * OUTSIDE DashboardLayoutWrapper because ExperimentShell provides its
                   * own AppLayout (full-screen immersive layout).  Nesting them inside
                   * DashboardLayoutWrapper would create a double sidebar + double header.
                   */}
                  <Route path="/experiment/density"            element={<ProtectedRoute><Lazy><DensityExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/cell-division"      element={<ProtectedRoute><Lazy><CellDivisionExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/atomic-structure"   element={<ProtectedRoute><Lazy><AtomicStructureExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/pendulum"           element={<ProtectedRoute><Lazy><PendulumExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/pressure"           element={<ProtectedRoute><Lazy><PressureExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/circuits"           element={<ProtectedRoute><Lazy><CircuitExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/refraction"         element={<ProtectedRoute><Lazy><RefractionExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/thermal"            element={<ProtectedRoute><Lazy><ThermalExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/lens"               element={<ProtectedRoute><Lazy><LensExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/starch"             element={<ProtectedRoute><Lazy><StarchExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/photosynthesis"     element={<ProtectedRoute><Lazy><PhotosynthesisExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/titration"          element={<ProtectedRoute><Lazy><TitrationExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/electrolysis"       element={<ProtectedRoute><Lazy><ElectrolysisExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/soil-texture"       element={<ProtectedRoute><Lazy><SoilTextureExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/metals-acids"       element={<ProtectedRoute><Lazy><MetalsAcidsExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/osmosis"            element={<ProtectedRoute><Lazy><OsmosisExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/oxygen"             element={<ProtectedRoute><Lazy><OxygenExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/diode-rectification" element={<ProtectedRoute><Lazy><DiodeExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/relative-density"   element={<ProtectedRoute><Lazy><RelativeDensityExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/transformer"        element={<ProtectedRoute><Lazy><TransformerExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/speed"              element={<ProtectedRoute><Lazy><SpeedExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/acceleration"       element={<ProtectedRoute><Lazy><AccelerationExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/newton-second-law"  element={<ProtectedRoute><Lazy><NewtonsSecondLawExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/friction"           element={<ProtectedRoute><Lazy><FrictionExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/center-of-gravity"  element={<ProtectedRoute><Lazy><CenterOfGravityExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/stability"          element={<ProtectedRoute><Lazy><StabilityExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/moments"            element={<ProtectedRoute><Lazy><MomentsExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/liquid-expansion"   element={<ProtectedRoute><Lazy><LiquidExpansionExperiment /></Lazy></ProtectedRoute>} />
                  <Route path="/experiment/transistor"         element={<ProtectedRoute><Lazy><TransistorExperiment /></Lazy></ProtectedRoute>} />

                  {/* Admin routes */}
                  <Route path="/admin"                         element={<AdminRoute><Lazy><AdminDashboard /></Lazy></AdminRoute>} />
                  <Route path="/admin/levels"                  element={<AdminRoute><Lazy><AdminLevels /></Lazy></AdminRoute>} />
                  <Route path="/admin/subjects"                element={<AdminRoute><Lazy><AdminSubjects /></Lazy></AdminRoute>} />
                  <Route path="/admin/lessons"                 element={<AdminRoute><Lazy><AdminLessons /></Lazy></AdminRoute>} />
                  <Route path="/admin/lessons/:lessonId/build"        element={<AdminRoute><Lazy><AdminLessonBuilder /></Lazy></AdminRoute>} />
                  <Route path="/admin/lessons/:lessonId/elite-build" element={<AdminRoute><Lazy><AdminEliteLessonBuilder /></Lazy></AdminRoute>} />
                  <Route path="/admin/quizzes"                 element={<AdminRoute><Lazy><AdminQuizzes /></Lazy></AdminRoute>} />
                  <Route path="/admin/students"                element={<AdminRoute><Lazy><AdminStudents /></Lazy></AdminRoute>} />
                  <Route path="/admin/payments"                element={<AdminRoute><Lazy><AdminPayments /></Lazy></AdminRoute>} />
                  <Route path="/admin/notifications"           element={<AdminRoute><Lazy><AdminNotifications /></Lazy></AdminRoute>} />
                  <Route path="/admin/experiments"             element={<AdminRoute><Lazy><AdminExperiments /></Lazy></AdminRoute>} />

                  {/* Catch-all */}
                  <Route path="*" element={<Lazy><NotFound /></Lazy>} />
                </Routes>
              </OnboardingProvider>
            </NotificationsProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
