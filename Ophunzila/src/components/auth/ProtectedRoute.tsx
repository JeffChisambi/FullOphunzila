import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";

/**
 * Wraps dashboard routes.
 * - While auth state is loading → show a full-screen spinner.
 * - Not authenticated → redirect to /login, preserving the intended URL.
 * - Authenticated but onboarding incomplete → redirect to /onboarding.
 * - Authenticated & onboarding done → render children normally.
 *
 * Pass skipOnboardingCheck={true} for the /onboarding route itself.
 */
interface Props {
  children:             ReactNode;
  skipOnboardingCheck?: boolean;
}

export default function ProtectedRoute({ children, skipOnboardingCheck = false }: Props) {
  const { isAuthenticated, loading: authLoading, user } = useAuth();
  const { needsOnboarding, onboardingChecked }          = useOnboarding();
  const location = useLocation();

  /* Wait for auth to resolve */
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  /* Not logged in */
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  /* Onboarding gate — skip for admins and for the /onboarding route itself */
  const isAdmin = user?.role === "admin" || user?.role === "teacher";
  if (!skipOnboardingCheck && !isAdmin && onboardingChecked && needsOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
