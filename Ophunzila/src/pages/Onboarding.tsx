import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useOnboarding } from "@/contexts/OnboardingContext";
import { enrollInLevel, getCourses, ApiCourse } from "@/lib/api";

import OnboardingStepper, { Step } from "@/components/onboarding/OnboardingStepper";
import SelectLevel           from "@/components/onboarding/SelectLevel";
import SelectPaymentPlan     from "@/components/onboarding/SelectPaymentPlan";
import SelectTrack           from "@/components/onboarding/SelectTrack";
import SelectSubjects        from "@/components/onboarding/SelectSubjects";
import OnboardingSummary     from "@/components/onboarding/OnboardingSummary";

const STEPS: Step[] = [
  { label: "Level",    description: "Choose your form" },
  { label: "Plan",     description: "Free or Premium" },
  { label: "Track",    description: "Sciences or Humanities" },
  { label: "Subjects", description: "Pick your courses" },
  { label: "Done",     description: "Confirm & start" },
];

const VARIANTS = {
  enter:  (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { state, needsOnboarding, onboardingChecked } = useOnboarding();

  const [step, setStep]         = useState(0);
  const [direction, setDirection] = useState(1);

  /* Map subject IDs → titles for the summary screen */
  const [subjectTitles, setSubjectTitles] = useState<Record<string, string>>({});

  /* If user already completed onboarding, send them to dashboard */
  useEffect(() => {
    if (onboardingChecked && !needsOnboarding) {
      navigate("/dashboard", { replace: true });
    }
  }, [onboardingChecked, needsOnboarding, navigate]);

  /* After track & level are chosen, preload course titles */
  useEffect(() => {
    if (state.levelId) {
      getCourses(state.levelId).then(courses => {
        const map: Record<string, string> = {};
        courses.forEach((c: ApiCourse) => { map[c.id] = c.title; });
        setSubjectTitles(map);
      });
    }
  }, [state.levelId]);

  function go(newStep: number) {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  }

  /* Enroll in level before moving from step 0 → 1 */
  async function handleLevelNext() {
    if (!state.levelId) return;
    try {
      await enrollInLevel(state.levelId);
    } catch {
      /* Already enrolled is fine — backend returns 409, we continue */
    }
    go(1);
  }

  if (!onboardingChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-border px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-7 w-auto" />
        </Link>

        <span className="text-xs text-muted-foreground font-medium">
          Step {step + 1} of {STEPS.length}
        </span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start px-4 py-8 sm:py-12">
        <div className="w-full max-w-xl">

          {/* Stepper */}
          <OnboardingStepper steps={STEPS} currentStep={step} />

          {/* Step content with animation */}
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: "easeInOut" }}
              >
                {step === 0 && (
                  <SelectLevel onNext={handleLevelNext} />
                )}
                {step === 1 && (
                  <SelectPaymentPlan
                    onNext={() => go(2)}
                    onBack={() => go(0)}
                  />
                )}
                {step === 2 && (
                  <SelectTrack
                    onNext={() => go(3)}
                    onBack={() => go(1)}
                  />
                )}
                {step === 3 && (
                  <SelectSubjects
                    onNext={() => go(4)}
                    onBack={() => go(2)}
                  />
                )}
                {step === 4 && (
                  <OnboardingSummary
                    onBack={() => go(3)}
                    subjectTitles={subjectTitles}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Skip link (only on step 0) */}
          {step === 0 && (
            <p className="text-center text-xs text-muted-foreground mt-6">
              Already set up?{" "}
              <button
                onClick={() => navigate("/dashboard")}
                className="text-primary font-medium hover:underline"
              >
                Go to Dashboard
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
