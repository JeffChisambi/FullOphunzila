import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap, CreditCard, FlaskConical,
  BookOpen, CheckCircle, ArrowRight, Loader2,
} from "lucide-react";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack:         () => void;
  subjectTitles:  Record<string, string>;
}

export default function OnboardingSummary({ onBack, subjectTitles }: Props) {
  const { state, markComplete } = useOnboarding();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const rows = [
    {
      icon:  <GraduationCap size={16} />,
      label: "Level",
      value: state.levelName || "—",
    },
    {
      icon:  <CreditCard size={16} />,
      label: "Plan",
      value: state.planType === "paid" ? "Premium" : "Free",
    },
    {
      icon:  state.track === "sciences" ? <FlaskConical size={16} /> : <BookOpen size={16} />,
      label: "Track",
      value: state.track ? state.track.charAt(0).toUpperCase() + state.track.slice(1) : "—",
    },
  ];

  async function handleStart() {
    setLoading(true);
    markComplete();
    navigate("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <CheckCircle size={42} className="text-primary" />
        </motion.div>
        <h2 className="font-heading font-extrabold text-2xl text-foreground">
          You're all set!
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Review your choices below, then start learning.
        </p>
      </div>

      {/* Summary card */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        {rows.map(row => (
          <div key={row.label} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center text-muted-foreground shrink-0">
              {row.icon}
            </div>
            <div className="flex-1 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{row.label}</span>
              <span className="text-sm font-semibold text-foreground">{row.value}</span>
            </div>
          </div>
        ))}

        {/* Subjects */}
        <div className="flex items-start gap-3 pt-2 border-t border-border">
          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center text-muted-foreground shrink-0 mt-0.5">
            <BookOpen size={16} />
          </div>
          <div className="flex-1">
            <span className="text-xs text-muted-foreground block mb-2">Subjects</span>
            <div className="flex flex-wrap gap-1.5">
              {state.subjects.map(id => (
                <span
                  key={id}
                  className="text-xs font-medium bg-primary/10 text-primary px-2.5 py-0.5 rounded-full"
                >
                  {subjectTitles[id] || id}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={loading}
          className="flex-1 border border-border bg-card text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/50 transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          onClick={handleStart}
          disabled={loading}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {loading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <>
              Start Learning <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
