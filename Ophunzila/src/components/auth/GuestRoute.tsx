import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";

/**
 * Wraps guest-only routes (/login, /signup).
 * - While loading → show a spinner.
 * - Authenticated + onboarding incomplete → redirect to /onboarding.
 * - Authenticated + onboarding done → redirect to /dashboard.
 * - Not authenticated → render children normally.
 */
export default function GuestRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading, user } = useAuth();
  const { needsOnboarding, onboardingChecked } = useOnboarding();

  if (loading || (isAuthenticated && !onboardingChecked)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.role === "admin") return <Navigate to="/admin" replace />;
    return <Navigate to={needsOnboarding ? "/onboarding" : "/dashboard"} replace />;
  }

  return <>{children}</>;
}
