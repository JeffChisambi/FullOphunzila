import React, { useState } from "react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell     from "@/components/lab/ExperimentShell";
import PendulumIntro       from "@/components/pendulum/PendulumIntro";
import PendulumLab         from "@/components/pendulum/PendulumLab";
import PendulumData        from "@/components/pendulum/PendulumData";
import PendulumConclusion  from "@/components/pendulum/PendulumConclusion";

const STAGES = [
  { id: "intro",      label: "Introduction", description: "In this section, we will learn about the simple pendulum and how its length affects the time it takes to swing." },
  { id: "lab",        label: "Experiment",   description: "Now it's time to gather your data. Adjust the length of the pendulum and measure the time for ten oscillations." },
  { id: "data",       label: "Data & Graph", description: "Let's analyze your results. We will plot the square of the period against the length to find the acceleration due to gravity." },
  { id: "conclusion", label: "Conclusion",   description: "Well done! Let's summarize our findings and compare our calculated value of g to the standard value." },
];

const THEME = {
  iconBg:    "bg-primary/10",
  iconColor: "text-primary",
  done:      "bg-primary",
  current:   "bg-primary",
  label:     "text-primary",
  dot:       "hsl(160,63%,32%)",
  button:    "bg-primary hover:bg-primary/90 text-white border-0",
};

const STAGE_COMPONENTS = [PendulumIntro, PendulumLab, PendulumData, PendulumConclusion];

function PendulumIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="2" x2="12" y2="6" strokeLinecap="round" />
      <line x1="12" y1="6" x2="18" y2="18" strokeLinecap="round" />
      <circle cx="18" cy="19" r="2" fill="currentColor" />
    </svg>
  );
}

export default function PendulumExperiment() {
  const [readings, setReadings] = useState([]);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(
    STAGES.length,
    () => setReadings([]),
  );

  const StageComponent = STAGE_COMPONENTS[step];

  return (
    <ExperimentShell
      title="Simple Pendulum"
      subject="Physics · Period & Length"
      icon={PendulumIcon}
      theme={THEME}
      stages={STAGES}
      step={step}
      dir={dir}
      onGoTo={goTo}
      onNext={next}
      onBack={back}
      onReset={reset}
    >
      <StageComponent readings={readings} setReadings={setReadings} onNext={next} />
    </ExperimentShell>
  );
}
