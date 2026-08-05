import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { getLevels, Level } from "@/lib/api";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onNext: () => void;
}

export default function SelectLevel({ onNext }: Props) {
  const { state, setLevel } = useOnboarding();
  const [levels, setLevels]   = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    getLevels()
      .then(setLevels)
      .catch(() => setApiError("Could not load levels. Please check your connection."))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (level: Level) => {
    setLevel(level.id, level.name);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-foreground">
          Choose your form / level
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Select the MSCE level you are currently studying.
        </p>
      </div>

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

      {!loading && !apiError && levels.length === 0 && (
        <div className="text-center py-12 text-muted-foreground text-sm">
          No levels found. Please contact your administrator.
        </div>
      )}

      <AnimatePresence>
        {!loading && levels.length > 0 && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
          >
            {levels.map(level => {
              const selected = state.levelId === level.id;
              return (
                <motion.button
                  key={level.id}
                  variants={{
                    hidden:  { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  onClick={() => handleSelect(level)}
                  className={`relative flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                    selected
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    selected ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{level.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">MSCE Level</p>
                  </div>
                  {selected && (
                    <CheckCircle2
                      size={18}
                      className="absolute top-3 right-3 text-primary"
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={onNext}
        disabled={!state.levelId}
        className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        Continue
      </button>
    </div>
  );
}
