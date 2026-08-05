import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { getMyLevel, Level } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export type PlanType  = "free" | "monthly" | "term";
export type TrackType = "sciences" | "humanities";

export interface OnboardingState {
  levelId:   string | null;
  levelName: string | null;
  planType:  PlanType | null;
  track:     TrackType | null;
  subjects:  string[];
}

interface OnboardingContextValue {
  state:            OnboardingState;
  setLevel:         (id: string, name: string) => void;
  setPlan:          (plan: PlanType) => void;
  setTrack:         (track: TrackType) => void;
  toggleSubject:    (id: string) => void;
  clearSubjects:    () => void;
  resetOnboarding:  () => void;
  needsOnboarding:  boolean;
  onboardingChecked: boolean;
  markComplete:     () => void;
}

const defaultState: OnboardingState = {
  levelId:   null,
  levelName: null,
  planType:  null,
  track:     null,
  subjects:  [],
};

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

const STORAGE_KEY = "msce_onboarding";

function loadFromStorage(): OnboardingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaultState;
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading: authLoading, user } = useAuth();

  const [state, setState]                       = useState<OnboardingState>(loadFromStorage);
  const [needsOnboarding, setNeedsOnboarding]   = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  /* Persist to localStorage whenever state changes */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  /* After auth resolves, check if the student needs onboarding */
  useEffect(() => {
    if (authLoading) return;

    // Not logged in — no onboarding needed
    if (!isAuthenticated) {
      setNeedsOnboarding(false);
      setOnboardingChecked(true);
      return;
    }

    // Admin (and teacher) accounts never go through student onboarding
    if (user?.role === "admin" || user?.role === "teacher") {
      setNeedsOnboarding(false);
      setOnboardingChecked(true);
      return;
    }

    // For students: check if they've already enrolled in a level
    getMyLevel()
      .then((level: Level | null) => {
        setNeedsOnboarding(!level);
      })
      .catch(() => {
        setNeedsOnboarding(false);
      })
      .finally(() => {
        setOnboardingChecked(true);
      });
  }, [isAuthenticated, authLoading, user?.role]);

  const setLevel = useCallback((id: string, name: string) => {
    setState(s => ({ ...s, levelId: id, levelName: name, subjects: [] }));
  }, []);

  const setPlan = useCallback((plan: PlanType) => {
    setState(s => ({ ...s, planType: plan, subjects: [] }));
  }, []);

  const setTrack = useCallback((track: TrackType) => {
    setState(s => ({ ...s, track, subjects: [] }));
  }, []);

  const toggleSubject = useCallback((id: string) => {
    setState(s => ({
      ...s,
      subjects: s.subjects.includes(id)
        ? s.subjects.filter(x => x !== id)
        : [...s.subjects, id],
    }));
  }, []);

  const clearSubjects = useCallback(() => {
    setState(s => ({ ...s, subjects: [] }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setState(defaultState);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const markComplete = useCallback(() => {
    setNeedsOnboarding(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <OnboardingContext.Provider value={{
      state,
      setLevel,
      setPlan,
      setTrack,
      toggleSubject,
      clearSubjects,
      resetOnboarding,
      needsOnboarding,
      onboardingChecked,
      markComplete,
    }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used inside <OnboardingProvider>");
  return ctx;
}
