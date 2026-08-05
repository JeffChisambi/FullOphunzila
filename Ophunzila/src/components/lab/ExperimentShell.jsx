import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";

import { useTheme } from "@/contexts/ThemeContext";
import AppLayout from "@/components/dashboard/AppLayout";

/**
 * Shared slide-transition variants — defined once here, never duplicated.
 */
export const slideVariants = {
  enter:  (dir) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   (dir) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
};

import VoiceAgent, { ExplainerToggle } from "./VoiceAgent";

/**
 * ExperimentShell — the single abstract layout shared by every experiment.
 */
export default function ExperimentShell({
  title,
  subject,
  icon: Icon,
  theme,
  stages,
  step,
  dir,
  onGoTo,
  onNext,
  onBack,
  onReset,
  canAdvance = true,
  maxWidth = "max-w-6xl",
  progressVariant = "full",
  barStages: barStagesProp,
  barOffset: barOffsetProp,
  extraHeaderControls,
  children,
}) {
  const { isDark } = useTheme();
  const [isExplainerMode, setIsExplainerMode] = React.useState(false);
  const total  = stages.length;
  const isLast = step === total - 1;

  // Text to speak based on current stage
  const currentStage = stages[step];
  const speechText = currentStage ? `Let's move on to the ${currentStage.label}. ${currentStage.description || ""}` : "";

  const showProgress =
    progressVariant === "full" ||
    (progressVariant === "middle" && step > 0 && step < total - 1);

  const barStages =
    barStagesProp ??
    (progressVariant === "middle" ? stages.slice(1, -1) : stages);

  const barOffset =
    barOffsetProp ?? (progressVariant === "middle" ? 1 : 0);

  /* Dashboard title with back button and icon */
  const DashboardTitle = (
    <div className="flex items-center gap-3">
      <Link
        to="/experiments"
        className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme.iconBg}`}>
          <Icon className={`w-4 h-4 ${theme.iconColor}`} />
        </div>
        <span className="font-heading font-bold">{title}</span>
      </div>
    </div>
  );

  /* Dashboard header controls */
  const HeaderControls = (
    <div className="flex items-center gap-2">
      <ExplainerToggle active={isExplainerMode} onToggle={() => setIsExplainerMode(!isExplainerMode)} />
      {extraHeaderControls}
      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="w-4 h-4" />
      </Button>
    </div>
  );

  return (
    <AppLayout 
      title={DashboardTitle} 
      subtitle={subject} 
      headerRight={HeaderControls}
      noPadding={true}
    >
      <div 
        className={`h-[calc(100vh-57px)] flex flex-col font-body overflow-hidden relative ${isDark ? "dark" : ""}`}
      >
        {/* Voice Agent Visualizer */}
        <AnimatePresence>
          {isExplainerMode && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="absolute bottom-24 right-6 z-50 pointer-events-none sm:bottom-20"
            >
              <div className="pointer-events-auto">
                <VoiceAgent text={speechText} isActive={isExplainerMode} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Decorative blobs (light mode only) — moved inside relative container */}
        {!isDark && (
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <svg className="absolute -top-24 -left-28 w-[380px] h-[340px] opacity-30" viewBox="0 0 380 340" fill="none">
              <ellipse cx="160" cy="160" rx="160" ry="145" fill="#a8dfc0" />
            </svg>
            <svg className="absolute -bottom-20 -right-20 w-[320px] h-[300px] opacity-25" viewBox="0 0 320 300" fill="none">
              <ellipse cx="150" cy="150" rx="150" ry="135" fill="#a8dfc0" />
            </svg>
          </div>
        )}

        {/* -- Progress bar — now a sub-header ---------------------------- */}
        {showProgress && (
          <div className="shrink-0 border-b border-border px-4 py-2 bg-background/40 backdrop-blur-sm z-10">
            <div className={`${maxWidth} mx-auto flex items-center gap-1.5`}>
              {barStages.map((s, i) => {
                const idx = i + barOffset;
                const isDone    = idx < step;
                const isCurrent = idx === step;
                if (progressVariant === "full") {
                  return (
                    <button
                      key={s.id ?? i}
                      onClick={() => onGoTo(idx)}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <div className={`w-full h-1.5 rounded-full transition-all duration-300 ${
                        isDone ? theme.done : isCurrent ? theme.current : "bg-muted"
                      }`} />
                      <span className={`text-[9px] font-medium hidden sm:block transition-colors ${
                        isCurrent ? theme.label : "text-muted-foreground/50"
                      }`}>{s.label}</span>
                    </button>
                  );
                }
                return (
                  <button
                    key={s.id ?? i}
                    onClick={() => onGoTo(idx)}
                    className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                      isDone ? theme.done : isCurrent ? theme.current : "bg-muted"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* -- Animated slide area ----------------------------------------- */}
        <div className="flex-1 relative overflow-hidden z-10">
          <AnimatePresence custom={dir} mode="wait">
            <motion.div
              key={step}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="absolute inset-0 overflow-y-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* -- Footer nav — integrated with dashboard bottom ------------- */}
        <footer className="shrink-0 bg-background/60 backdrop-blur-xl border-t border-border px-4 py-3 z-20 pb-24 lg:pb-3">
          <div className={`${maxWidth} mx-auto flex items-center justify-between gap-4`}>
            <Button
              variant="outline"
              onClick={onBack}
              disabled={step === 0}
              className="gap-2 min-w-[90px]"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>

            <div className="hidden sm:flex items-center gap-1.5">
              {stages.map((_, i) => (
                <motion.div
                  key={i}
                  onClick={() => onGoTo(i)}
                  animate={{
                    width: i === step ? 20 : 8,
                    backgroundColor: i === step ? theme.dot : "hsl(220,14%,85%)",
                  }}
                  transition={{ duration: 0.3 }}
                  className="h-2 rounded-full cursor-pointer"
                />
              ))}
            </div>

            {!isLast ? (
              <Button
                onClick={onNext}
                disabled={!canAdvance}
                className={`gap-2 min-w-[90px] ${theme.button}`}
              >
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={onReset}
                className={`gap-2 min-w-[90px] ${theme.button}`}
              >
                <RotateCcw className="w-4 h-4" /> Restart
              </Button>
            )}
          </div>
        </footer>
      </div>
    </AppLayout>
  );
}
