import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, Zap, Star, Loader2, AlertCircle } from "lucide-react";
import { useOnboarding, PlanType } from "@/contexts/OnboardingContext";
import { initiatePayment } from "@/lib/api";

interface Props {
  onNext: () => void;
  onBack: () => void;
}

const PLANS: {
  id:       PlanType;
  label:    string;
  price:    string;
  badge:    string | null;
  icon:     ReactNode;
  features: string[];
  highlight: boolean;
}[] = [
  {
    id:    "free",
    label: "Free Access",
    price: "MWK 0",
    badge: null,
    icon:  <Zap size={22} />,
    features: [
      "Basic study materials",
      "Limited AI tutor usage",
      "Sample quizzes",
    ],
    highlight: false,
  },
  {
    id:    "monthly",
    label: "Monthly Pro",
    price: "MWK 10,000 / month",
    badge: null,
    icon:  <Star size={22} />,
    features: [
      "Full course access",
      "Unlimited AI tutor",
      "Mock exam prep",
      "Progress tracking",
    ],
    highlight: false,
  },
  {
    id:    "term",
    label: "Term Success",
    price: "MWK 25,000 / 3 months",
    badge: "Best Value",
    icon:  <Check size={22} />,
    features: [
      "Everything in Pro",
      "Priority AI support",
      "Downloadable notes",
      "Best for MSCE prep",
    ],
    highlight: true,
  },
];

export default function SelectPaymentPlan({ onNext, onBack }: Props) {
  const { state, setPlan } = useOnboarding();
  const [submitting, setSubmitting]   = useState(false);
  const [apiError, setApiError]       = useState("");

  async function handleContinue() {
    if (!state.planType) return;
    setApiError("");
    setSubmitting(true);
    try {
      await initiatePayment(state.planType);
      onNext();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Could not confirm your plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-foreground">
          Choose a payment plan
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Start free and upgrade anytime to unlock all subjects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan, i) => {
          const selected = state.planType === plan.id;
          return (
            <motion.button
              key={plan.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setPlan(plan.id)}
              className={`relative flex flex-col gap-4 p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                selected
                  ? "border-primary bg-primary/5 shadow-md"
                  : plan.highlight
                  ? "border-primary/30 bg-card hover:border-primary/60"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-4 bg-primary text-white text-[10px] font-bold px-3 py-0.5 rounded-full">
                  {plan.badge}
                </span>
              )}

              {selected && (
                <div className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
              )}

              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                selected ? "bg-primary text-white" : "bg-muted text-muted-foreground"
              }`}>
                {plan.icon}
              </div>

              <div>
                <p className="font-bold text-foreground">{plan.label}</p>
                <p className="text-primary font-semibold text-sm mt-0.5">{plan.price}</p>
              </div>

              <ul className="space-y-1.5">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Check size={12} className="text-primary mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.button>
          );
        })}
      </div>

      {apiError && (
        <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          {apiError}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 border border-border bg-card text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={!state.planType || submitting}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          Continue
        </button>
      </div>
    </div>
  );
}
