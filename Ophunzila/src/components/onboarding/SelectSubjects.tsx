import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, AlertCircle, CheckCircle2, BookOpen, Lock } from "lucide-react";
import { getCourses, ensureCourseSelection, ApiCourse } from "@/lib/api";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onNext: () => void;
  onBack: () => void;
}

/* Classify a course title into sciences or humanities */
const SCIENCE_KEYWORDS  = ["math", "biology", "chemistry", "physics", "agriculture", "computer", "science"];
const HUMANITY_KEYWORDS = ["english", "history", "geography", "civic", "bible", "french", "chichewa", "social", "commerce", "business", "art"];

function getTrackForCourse(title: string): "sciences" | "humanities" | "both" {
  const t = title.toLowerCase();
  const isSci  = SCIENCE_KEYWORDS.some(k => t.includes(k));
  const isHum  = HUMANITY_KEYWORDS.some(k => t.includes(k));
  if (isSci && !isHum) return "sciences";
  if (isHum && !isSci) return "humanities";
  return "both";
}

export default function SelectSubjects({ onNext, onBack }: Props) {
  const { state, toggleSubject } = useOnboarding();
  const { levelId, planType, track, subjects } = state;

  const [courses,  setCourses]  = useState<ApiCourse[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const maxAllowed = planType === "free" ? 1 : Infinity;

  useEffect(() => {
    if (!levelId) return;
    setLoading(true);
    getCourses(levelId)
      .then(all => {
        const filtered = all.filter(c => {
          const ct = getTrackForCourse(c.title);
          return ct === track || ct === "both";
        });
        setCourses(filtered);
      })
      .catch(() => setApiError("Could not load subjects. Please try again."))
      .finally(() => setLoading(false));
  }, [levelId, track]);

  function handleToggle(courseId: string) {
    const alreadySelected = subjects.includes(courseId);
    if (!alreadySelected && subjects.length >= maxAllowed) {
      setSubmitError(
        planType === "free"
          ? "Free plan allows only 1 subject. Upgrade to Premium to select more."
          : "Maximum subjects reached."
      );
      return;
    }
    setSubmitError("");
    toggleSubject(courseId);
  }

  async function handleContinue() {
    if (subjects.length === 0) {
      setSubmitError("Please select at least one subject.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      for (const courseId of subjects) {
        await ensureCourseSelection(courseId, true);
      }
      onNext();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Could not enrol in subjects. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-foreground">
          Select your subjects
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {planType === "free"
            ? "Free plan: choose 1 subject. Upgrade to Premium for all subjects."
            : "Premium plan: select as many subjects as you want."}
        </p>
      </div>

      {planType === "free" && (
        <div className="flex items-center gap-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-xl px-4 py-2.5">
          <Lock size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
            Free plan — 1 subject only. {subjects.length}/1 selected.
          </p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      )}

      {apiError && (
        <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          {apiError}
        </div>
      )}

      {!loading && !apiError && courses.length === 0 && (
        <div className="text-center py-12 text-muted-foreground text-sm">
          No subjects found for this level and track. Please go back and try a different combination.
        </div>
      )}

      <AnimatePresence>
        {!loading && courses.length > 0 && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          >
            {courses.map(course => {
              const selected = subjects.includes(course.id);
              const locked   = !selected && subjects.length >= maxAllowed;
              return (
                <motion.button
                  key={course.id}
                  variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                  onClick={() => !locked && handleToggle(course.id)}
                  disabled={locked}
                  className={`relative flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                    selected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : locked
                      ? "border-border bg-muted/30 opacity-50 cursor-not-allowed"
                      : "border-border bg-card hover:border-primary/40 hover:bg-muted/20"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    selected ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    <BookOpen size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm leading-tight">{course.title}</p>
                    {course.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{course.description}</p>
                    )}
                  </div>
                  {selected && (
                    <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {submitError && (
        <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          {submitError}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={submitting}
          className="flex-1 border border-border bg-card text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/50 transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={subjects.length === 0 || submitting}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          {submitting ? "Enrolling…" : "Continue"}
        </button>
      </div>
    </div>
  );
}
