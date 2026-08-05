import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

// Shared lab components
import StopwatchSVG from "@/components/lab/shared/StopwatchSVG";
import MeterRuleSVG from "@/components/lab/shared/MeterRuleSVG";

/* --- Custom SVG Components --------------------------------- */

/**
 * Toy Car SVG
 */
function ToyCarSVG({ moving = false, progress = 0 }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full max-h-[140px]" style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.12))" }}>
      <motion.g
        animate={moving ? { x: [0, 5, 0] } : {}}
        transition={{ duration: 0.2, repeat: Infinity }}
      >
        {/* Body shadow */}
        <ellipse cx="100" cy="110" rx="70" ry="8" fill="#000" fillOpacity="0.1" />
        
        {/* Car Body */}
        <path d="M30 100 L170 100 L170 85 Q170 70 155 65 L140 40 Q130 30 115 30 L85 30 Q70 30 60 40 L45 65 Q30 70 30 85 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
        
        {/* Windows */}
        <path d="M65 42 L88 42 L88 65 L48 65 Q55 50 65 42 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.5" />
        <path d="M95 42 L132 42 Q140 50 145 65 L95 65 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.5" />
        
        {/* Details */}
        <rect x="155" y="75" width="10" height="6" rx="1" fill="#fef08a" opacity="0.8" />
        <rect x="35" y="75" width="8" height="6" rx="1" fill="#ef4444" stroke="#b91c1c" />
        
        {/* Wheels */}
        <motion.circle 
          cx="60" cy="100" r="14" fill="#1e293b" stroke="#0f172a" strokeWidth="2"
          animate={moving ? { rotate: 360 } : {}}
          transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
        />
        <circle cx="60" cy="100" r="6" fill="#94a3b8" />
        
        <motion.circle 
          cx="140" cy="100" r="14" fill="#1e293b" stroke="#0f172a" strokeWidth="2"
          animate={moving ? { rotate: 360 } : {}}
          transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
        />
        <circle cx="140" cy="100" r="6" fill="#94a3b8" />
      </motion.g>
    </svg>
  );
}

/**
 * Track and Flags SVG
 */
function TrackSVG({ distance = 2.0, carPosition = 0, carMoving = false }) {
  return (
    <svg viewBox="0 0 400 160" className="w-full h-full">
      {/* Background / Perspective lines */}
      <path d="M0 130 L400 130" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
      
      {/* Track */}
      <rect x="20" y="125" width="360" height="15" rx="2" fill="#475569" />
      <rect x="20" y="127" width="360" height="2" fill="#ffffff" opacity="0.3" strokeDasharray="10 5" />
      
      {/* Measurement Ticks */}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={40 + i * 32} y1="140" x2={40 + i * 32} y2="150" stroke="#94a3b8" strokeWidth="1" />
      ))}
      <text x="40" y="158" textAnchor="middle" fontSize="8" fill="#64748b">0m</text>
      <text x="360" y="158" textAnchor="middle" fontSize="8" fill="#64748b">{distance}m</text>

      {/* Flags */}
      <g transform="translate(40, 125)">
        <line x1="0" y1="0" x2="0" y2="-40" stroke="#1e293b" strokeWidth="2" />
        <path d="M0 -40 L20 -30 L0 -20 Z" fill="#22c55e" />
        <text x="-5" y="-45" fontSize="8" fontWeight="bold" fill="#22c55e">START</text>
      </g>
      
      <g transform={`translate(${40 + 320}, 125)`}>
        <line x1="0" y1="0" x2="0" y2="-40" stroke="#1e293b" strokeWidth="2" />
        <path d="M0 -40 L20 -30 L0 -20 Z" fill="#ef4444" />
        <text x="-5" y="-45" fontSize="8" fontWeight="bold" fill="#ef4444">FINISH</text>
      </g>

      {/* Animated Car */}
      <motion.g 
        animate={{ x: 40 + (carPosition * 320) }}
        transition={carMoving ? { duration: 0, ease: "linear" } : { duration: 0.3 }}
      >
        <g transform="scale(0.3) translate(-100, -130)">
          <ToyCarSVG moving={carMoving} />
        </g>
      </motion.g>
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "Experiment"  },
  { id: 4, label: "Analysis"    },
  { id: 5, label: "Graph"       },
  { id: 6, label: "Conclusion"  },
];

const THEME = {
  iconBg:    "bg-sky-500/10",
  iconColor: "text-sky-600",
  done:      "bg-sky-500",
  current:   "bg-sky-500",
  label:     "text-sky-600",
  dot:       "hsl(199,89%,48%)",
  button:    "bg-sky-600 hover:bg-sky-700 text-white border-0",
};

/* --- Materials --------------------------------------------- */
const MATERIALS = [
  {
    id: "stopwatch",
    name: "Digital Stopwatch",
    material: "Electronic oscillator, LCD display",
    reason: "Used to record the exact duration of travel. A digital stopwatch is more precise than an analogue one, providing measurements down to 0.01 seconds.",
    tag: "Time Measurement",
    tagColor: "text-blue-700 bg-blue-500/10 border-blue-500/20",
    Component: () => <StopwatchSVG glow />,
  },
  {
    id: "meterrule",
    name: "Metre Rule",
    material: "Wood or Plastic with etched markings",
    reason: "Essential for measuring the distance between the start and finish lines. Its rigid structure ensures measurement accuracy across short distances.",
    tag: "Distance Measurement",
    tagColor: "text-amber-700 bg-amber-500/10 border-amber-500/20",
    Component: () => <MeterRuleSVG glow />,
  },
  {
    id: "toycar",
    name: "Low-Friction Toy Car",
    material: "Plastic body, low-resistance axles",
    reason: "Serves as the moving object. Its lightweight and low-friction wheels ensure that its speed remains relatively constant throughout the measured distance.",
    tag: "Subject",
    tagColor: "text-red-700 bg-red-500/10 border-red-500/20",
    Component: () => <ToyCarSVG />,
  },
  {
    id: "track",
    name: "Smooth Track",
    material: "Polished wood or PVC surface",
    reason: "Provides a straight path for the car. The smooth surface minimizes friction, which is crucial for getting reliable speed data.",
    tag: "Infrastructure",
    tagColor: "text-slate-700 bg-slate-500/10 border-slate-500/20",
    Component: () => (
       <div className="w-full max-h-[160px] flex items-center justify-center p-4 bg-muted/30 rounded-2xl border border-border">
         <TrackSVG distance={2.0} />
       </div>
    ),
  },
  {
    id: "markers",
    name: "Marker Tape",
    material: "Adhesive paper or vinyl",
    reason: "Used to mark clear start and finish points. Clear boundaries prevent human error when starting and stopping the stopwatch.",
    tag: "Reference",
    tagColor: "text-green-700 bg-green-500/10 border-green-500/20",
    Component: () => (
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-10">
           <div className="flex flex-col items-center">
             <div className="w-10 h-6 bg-green-500 rounded-sm mb-1" />
             <span className="text-[10px] font-bold text-green-700 uppercase">Start</span>
           </div>
           <div className="flex flex-col items-center">
             <div className="w-10 h-6 bg-red-500 rounded-sm mb-1" />
             <span className="text-[10px] font-bold text-red-700 uppercase">Finish</span>
           </div>
        </div>
        <p className="text-[10px] text-muted-foreground">Standard PVC adhesive tape</p>
      </div>
    ),
  },
];

/* --- Speed Icon -------------------------------------------- */
function SpeedIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" />
      <path d="M12 7v5l3 3" />
      <path d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" opacity="0.2" />
      <path d="M19 19L22 22" strokeLinecap="round" />
    </svg>
  );
}

/* --- Main component ------------------------------------------ */
export default function SpeedExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [distance, setDistance]       = useState(2.0); // metres
  const [trials, setTrials]           = useState([]);
  const [isRunning, setIsRunning]     = useState(false);
  const [carPos, setCarPos]           = useState(0);
  const [timer, setTimer]             = useState(0);
  const [experimentDone, setExperimentDone] = useState(false);
  const [selectedTrialIdx, setSelectedTrialIdx] = useState(null);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setDistance(2.0);
    setTrials([]);
    setIsRunning(false);
    setCarPos(0);
    setTimer(0);
    setExperimentDone(false);
    setSelectedTrialIdx(null);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Animation for the car run
  useEffect(() => {
    let frame;
    if (isRunning) {
      const startTime = Date.now();
      const speed = 0.4 + Math.random() * 0.2; // random consistent speed for the car
      
      const animate = () => {
        const now = Date.now();
        const elapsed = (now - startTime) / 1000;
        const progress = (elapsed * speed) / distance;
        
        if (progress >= 1) {
          setCarPos(1);
          setTimer(elapsed);
          setIsRunning(false);
          setTrials(prev => [...prev, { distance, time: elapsed, speed: distance / elapsed }]);
        } else {
          setCarPos(progress);
          setTimer(elapsed);
          frame = requestAnimationFrame(animate);
        }
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isRunning, distance]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return trials.length >= 3;
    if (step === 4) return trials.length >= 3;
    return true;
  })();

  const avgSpeed = trials.length > 0 
    ? trials.reduce((acc, t) => acc + t.speed, 0) / trials.length 
    : 0;

  return (
    <ExperimentShell
      title="Measuring Speed"
      subject="Physics · Mechanics"
      icon={SpeedIcon}
      theme={THEME}
      stages={STEPS}
      step={step}
      dir={dir}
      onGoTo={goTo}
      onNext={next}
      onBack={back}
      onReset={reset}
      canAdvance={canAdvance}
      maxWidth="max-w-5xl"
      progressVariant="middle"
    >
      <div className="min-h-full max-w-5xl mx-auto px-4 py-6 pb-24 flex flex-col justify-center">

        {/* ══ STEP 0: INTRO ══════════════════════════════════════════ */}
        {step === 0 && (
          <div className="flex flex-col gap-6 items-center text-center max-w-2xl mx-auto">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.55 }}>
              <div className="w-20 h-20 rounded-2xl bg-sky-500/10 flex items-center justify-center mx-auto mb-4">
                <SpeedIcon className="w-10 h-10 text-sky-600" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-sky-500/10 text-sky-700 text-xs font-semibold mb-3">
                Physics · Mechanics
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">
                Measuring Speed
              </h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Speed is the rate at which an object covers distance. In this experiment, you will measure the 
                <strong className="text-foreground"> average speed</strong> of a toy car by timing how long it takes 
                to travel a known distance. You will learn the importance of repeated trials and calculating averages.
              </p>
            </motion.div>

            <div className="w-full max-w-md mx-auto p-6 rounded-2xl bg-sky-500/5 border border-sky-500/20">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-2">The Fundamental Formula</p>
              <div className="bg-white rounded-xl p-4 border border-sky-100 shadow-sm">
                <p className="text-3xl font-extrabold font-heading text-sky-600">Speed = Distance / Time</p>
                <p className="text-sm text-muted-foreground mt-1">v = d / t</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
              {[
                { label: "Standard Unit", value: "m/s", sub: "metres per second" },
                { label: "Measurement", value: "Average", sub: "Total d / Total t" },
                { label: "Scalar", value: "Speed", sub: "Magnitude only" },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-xl bg-card border border-border text-center">
                  <p className="text-sm font-extrabold font-heading text-sky-600">{s.value}</p>
                  <p className="text-[11px] font-semibold text-foreground">{s.label}</p>
                  <p className="text-[10px] text-muted-foreground">{s.sub}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">Press <strong>Next</strong> to meet your equipment.</p>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS (MEET YOUR EQUIPMENT) ═════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-5 w-full">
            <div className="text-center">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-700 mb-2">
                Step 1 — Equipment
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Meet Your Equipment</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl mx-auto">
                Select each component to learn what it is made of and why it was chosen for measuring speed.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {MATERIALS.map((m, i) => (
                <button key={m.id} onClick={() => setMaterialIdx(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    materialIdx === i
                      ? "bg-sky-600 text-white border-sky-600 shadow-md"
                      : "bg-card text-muted-foreground border-border hover:border-sky-300"
                  }`}>
                  {m.name.split(" ")[0]}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={materialIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="rounded-3xl border-2 border-sky-500/20 bg-gradient-to-br from-card to-sky-500/5 p-6 flex items-center justify-center" style={{ minHeight: 260 }}>
                  <div className="w-full max-w-[200px] mx-auto">
                    {React.createElement(MATERIALS[materialIdx].Component)}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border mb-2 ${MATERIALS[materialIdx].tagColor}`}>
                      {MATERIALS[materialIdx].tag}
                    </span>
                    <h3 className="text-xl font-extrabold font-heading">{MATERIALS[materialIdx].name}</h3>
                  </div>
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-muted/50 border border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-0.5 shrink-0">Material</span>
                    <span className="text-sm text-foreground font-semibold">{MATERIALS[materialIdx].material}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-sky-500/5 border border-sky-500/15">
                    <p className="text-xs font-bold text-sky-700 mb-1.5">Why this component?</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{MATERIALS[materialIdx].reason}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setMaterialIdx(i => Math.max(0, i - 1))} disabled={materialIdx === 0}
                      className="px-3 py-2 rounded-lg border border-border text-xs font-semibold disabled:opacity-40 hover:bg-muted">← Prev</button>
                    <span className="text-xs text-muted-foreground flex-1 text-center">{materialIdx + 1} / {MATERIALS.length}</span>
                    <button onClick={() => setMaterialIdx(i => Math.min(MATERIALS.length - 1, i + 1))} disabled={materialIdx === MATERIALS.length - 1}
                      className="px-3 py-2 rounded-lg border border-border text-xs font-semibold disabled:opacity-40 hover:bg-muted">Next →</button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center w-full">
            <div className="rounded-3xl border-2 border-sky-500/20 bg-gradient-to-br from-card to-sky-500/5 p-4 flex flex-col items-center justify-center" style={{ minHeight: 300 }}>
              <TrackSVG distance={distance} carPosition={0} />
              {setupPhase >= 1 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex gap-4">
                   <div className="p-2 bg-white rounded-lg border border-border flex items-center gap-2 shadow-sm">
                     <Ruler className="w-4 h-4 text-sky-600" />
                     <span className="text-xs font-bold">{distance}m Distance</span>
                   </div>
                   <div className="p-2 bg-white rounded-lg border border-border flex items-center gap-2 shadow-sm">
                     <Timer className="w-4 h-4 text-sky-600" />
                     <span className="text-xs font-bold">Timer Ready</span>
                   </div>
                </motion.div>
              )}
            </div>

            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-700">Step 2 — Setup</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Prepare the Runway</h2>
              
              <div className="space-y-2">
                {[
                  { label: "Clean the surface and lay out the track" },
                  { label: "Use the metre rule to measure out 2.0 metres" },
                  { label: "Place marker tape at 0m (Start) and 2m (Finish)" },
                  { label: "Place the car behind the Start line" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                    setupPhase > i ? "border-green-400 bg-green-500/5" : setupPhase === i ? "border-sky-400 bg-sky-500/5" : "border-border opacity-50"
                  }`}>
                    <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                      setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-sky-500 text-white" : "bg-muted"
                    }`}>{setupPhase > i ? "✓" : i + 1}</span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                ))}
              </div>

              {setupPhase < 4 ? (
                <Button onClick={() => setSetupPhase(p => p + 1)} className="w-full">
                  {setupPhase === 0 ? "Lay Track" : setupPhase === 1 ? "Measure Distance" : setupPhase === 2 ? "Place Markers" : "Position Car"}
                </Button>
              ) : (
                <div className="p-3 rounded-xl bg-green-500/8 border border-green-500/25 text-center">
                  <p className="text-sm font-bold text-green-700">✓ Setup complete! Ready for trial.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-6 w-full">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold font-heading">Perform Trials</h2>
              <p className="text-sm text-muted-foreground">Release the car and time how long it takes to travel {distance}m.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-3xl border-2 border-sky-500/20 bg-gradient-to-br from-card to-sky-500/5 p-8">
                  <TrackSVG distance={distance} carPosition={carPos} carMoving={isRunning} />
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex-1 p-4 rounded-2xl bg-card border border-border flex justify-between items-center">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                         <Clock className="w-5 h-5 text-sky-600" />
                       </div>
                       <div>
                         <p className="text-[10px] uppercase font-bold text-muted-foreground">Live Timer</p>
                         <p className="text-2xl font-black font-heading tabular-nums text-sky-600">{timer.toFixed(2)}<span className="text-xs font-bold ml-1">s</span></p>
                       </div>
                    </div>
                    <Button onClick={() => { setIsRunning(true); setCarPos(0); setTimer(0); }} disabled={isRunning} className="gap-2">
                      <Play className="w-4 h-4" /> {trials.length === 0 ? "Start Run" : "Next Run"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-card border border-border">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Trial History</h3>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">{trials.length} / 3 Trials</span>
                  </div>
                  
                  <div className="space-y-2">
                    {trials.length === 0 && <p className="text-xs text-muted-foreground italic">No runs completed yet...</p>}
                    {trials.map((t, i) => (
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border">
                        <span className="text-xs font-bold">Trial {i + 1}</span>
                        <span className="text-xs font-black">{t.time.toFixed(2)}s</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {trials.length >= 3 && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-2xl bg-green-500/5 border border-green-500/20">
                    <p className="text-xs font-bold text-green-700 mb-2">Data Sufficient!</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">You have completed 3 trials. This reduces the impact of timing errors. Press Next to analyze.</p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══ STEP 4: ANALYSIS ════════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto">
             <div className="text-center">
               <h2 className="text-2xl font-extrabold font-heading">Data Analysis</h2>
               <p className="text-sm text-muted-foreground">Calculate the speed for each trial and the overall average.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trials.map((t, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-card border border-border text-center">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Trial {i+1}</p>
                    <div className="space-y-1 mb-3">
                       <p className="text-xs font-medium text-muted-foreground">{t.distance}m / {t.time.toFixed(2)}s</p>
                       <p className="text-2xl font-black text-sky-600 font-heading">{t.speed.toFixed(2)}<span className="text-xs ml-1">m/s</span></p>
                    </div>
                  </div>
                ))}
             </div>

             <div className="p-6 rounded-3xl bg-sky-600 text-white shadow-xl shadow-sky-500/20 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <BarChart3 className="w-24 h-24" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] mb-2 opacity-80">Average Calculated Speed</p>
                <p className="text-5xl font-black font-heading mb-2">{avgSpeed.toFixed(3)}<span className="text-xl ml-2">m/s</span></p>
                <p className="text-sm opacity-90 max-w-md mx-auto">
                  Based on your 3 trials, the toy car traveled at an average rate of {avgSpeed.toFixed(3)} metres every second.
                </p>
             </div>

             <div className="p-4 rounded-2xl bg-muted/50 border border-border flex items-start gap-4">
                <div className="p-2 rounded-xl bg-white border border-border shrink-0">
                   <Info className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                   <p className="text-sm font-bold text-foreground">Observation</p>
                   <p className="text-xs text-muted-foreground leading-relaxed">
                     Notice that the times are slightly different for each run. This is why we take multiple readings — it accounts for human reaction time when pressing the stopwatch.
                   </p>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 5: GRAPH ══════════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-6 w-full">
             <div className="text-center">
               <h2 className="text-2xl font-extrabold font-heading">Distance vs Time Graph</h2>
               <p className="text-sm text-muted-foreground">Visualize the relationship between distance and the time taken.</p>
             </div>

             <div className="bg-card border border-border rounded-3xl p-8 h-[360px] relative">
                {/* Simple Graph Drawing */}
                <div className="absolute inset-12 border-l-2 border-b-2 border-slate-700">
                    <svg className="w-full h-full overflow-visible" style={{ position: 'absolute', top: 0, left: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
                       {/* Grid lines */}
                       {[0, 1, 2, 3, 4, 5].map(i => (
                         <React.Fragment key={i}>
                           <line x1="0" y1={i * 20} x2="100" y2={i * 20} stroke="#e2e8f0" strokeWidth="0.5" />
                           <line x1={i * 20} y1="0" x2={i * 20} y2="100" stroke="#e2e8f0" strokeWidth="0.5" />
                         </React.Fragment>
                       ))}

                       {/* Data points */}
                       {trials.map((t, i) => {
                         const x = (t.time / 6) * 100; // max time approx 6s for scale
                         const y = 100 - (t.distance / 2.5) * 100; // max distance 2.5m for scale
                         if (isNaN(x) || isNaN(y)) return null;
                         return (
                           <motion.circle key={i} initial={{ r: 0 }} animate={{ r: 2 }} transition={{ delay: i * 0.2 }}
                             cx={x} cy={y} fill="#0284c7" stroke="white" strokeWidth="0.5" />
                         );
                       })}

                       {/* Line of best fit */}
                       {avgSpeed > 0 && (
                         <motion.line 
                           initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.8 }}
                           x1="0" y1="100" x2="100" y2={Math.max(0, 100 - ( (distance / 2.5) / ( (distance/avgSpeed) / 6 ) * 100 ))} 
                           stroke="#0284c7" strokeWidth="1" strokeDasharray="2 1"
                         />
                       )}
                    </svg>
                    
                    {/* Y Axis Label - Out of SVG for easier positioning */}
                    <div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-muted-foreground whitespace-nowrap">DISTANCE (m)</div>
                    {/* X Axis Label */}
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted-foreground whitespace-nowrap">TIME (s)</div>

                    {/* Axis numbers */}
                    <div className="absolute -left-6 top-0 text-[9px] font-bold text-muted-foreground">2.5</div>
                    <div className="absolute -left-6 bottom-0 text-[9px] font-bold text-muted-foreground">0</div>
                    <div className="absolute left-0 -bottom-6 text-[9px] font-bold text-muted-foreground">0</div>
                    <div className="absolute right-0 -bottom-6 text-[9px] font-bold text-muted-foreground">6.0</div>
                </div>
                
                <div className="absolute top-10 right-10 flex flex-col gap-2">
                   <div className="flex items-center gap-2 text-[10px] font-bold text-sky-700">
                      <div className="w-4 h-0.5 bg-sky-600 border-dashed" /> Line of Best Fit (v = {avgSpeed.toFixed(2)} m/s)
                   </div>
                   <div className="flex items-center gap-2 text-[10px] font-bold text-sky-700">
                      <div className="w-2 h-2 rounded-full bg-sky-600" /> Trial Data Points
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
             <div className="text-center">
               <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 text-xs font-semibold mb-3 border border-sky-500/20">🏁 Conclusion</span>
               <h2 className="text-3xl font-extrabold font-heading">What Did We Learn?</h2>
             </div>

             <div className="space-y-3">
                {[
                  {
                    title: "The Relationship is Linear",
                    desc: "Distance and time are directly proportional for an object moving at a constant speed. This results in a straight line on a distance-time graph.",
                    icon: <ArrowRight className="w-4 h-4" />
                  },
                  {
                    title: "Gradient equals Speed",
                    desc: "The steeper the line on a distance-time graph, the faster the object is moving. The gradient (slope) of the line represents the speed.",
                    icon: <BarChart3 className="w-4 h-4" />
                  },
                  {
                    title: "Minimizing Experimental Error",
                    desc: "By taking 3 trials and calculating an average, we reduced the impact of anomalies caused by reaction times or slight variations in the car's launch.",
                    icon: <RotateCcw className="w-4 h-4" />
                  }
                ].map((item, i) => (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={i}
                    className="p-4 rounded-2xl bg-card border border-border flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0 text-sky-600">{item.icon}</div>
                    <div>
                      <h4 className="font-bold text-sm">{item.title}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-1">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
             </div>

             <div className="mt-4 flex justify-center">
                <Button onClick={reset} variant="outline" className="gap-2">
                  <RotateCcw className="w-4 h-4" /> Reset Experiment
                </Button>
             </div>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
