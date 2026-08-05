import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Activity, Sliders, TrendingUp
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

// Shared lab components
import MeterRuleSVG from "@/components/lab/shared/MeterRuleSVG";

/* --- Custom SVG Components --------------------------------- */

/**
 * Ticker Timer SVG
 */
function TickerTimerSVG({ vibrating = false }) {
  return (
    <svg viewBox="0 0 200 160" className="w-full max-h-[160px]" style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.15))" }}>
      {/* Base */}
      <rect x="30" y="80" width="140" height="40" rx="4" fill="#334155" stroke="#1e293b" strokeWidth="2" />
      <rect x="40" y="85" width="120" height="30" rx="2" fill="#475569" opacity="0.3" />
      
      {/* Electromagnetic coil area */}
      <rect x="60" y="50" width="80" height="30" rx="2" fill="#1e293b" />
      <rect x="70" y="55" width="60" height="20" fill="#92400e" stroke="#78350f" strokeWidth="1" /> {/* Copper coil */}
      
      {/* Vibrating Arm */}
      <motion.g
        animate={vibrating ? { rotate: [0, -2, 0, 2, 0] } : {}}
        transition={{ duration: 0.02, repeat: Infinity }}
        style={{ originX: "60px", originY: "65px" }}
      >
        <rect x="60" y="62" width="100" height="6" rx="2" fill="#94a3b8" stroke="#64748b" />
        <circle cx="150" cy="65" r="4" fill="#ef4444" /> {/* The striker */}
      </motion.g>

      {/* Carbon Disc / Tape Path */}
      <circle cx="150" cy="85" r="15" fill="#000" opacity="0.2" />
      <line x1="20" y1="85" x2="180" y2="85" stroke="#fff" strokeWidth="6" opacity="0.8" /> {/* Tape path */}
      
      {/* Terminals */}
      <circle cx="50" cy="110" r="6" fill="#ef4444" />
      <circle cx="150" cy="110" r="6" fill="#000" />
      <text x="50" y="130" textAnchor="middle" fontSize="8" fill="#64748b" fontWeight="bold">12V AC</text>
    </svg>
  );
}

/**
 * Trolley and Ramp SVG
 */
function TrolleyRampSVG({ angle = 15, trolleyPos = 0, vibrating = false }) {
  const rad = (angle * Math.PI) / 180;
  const rampLength = 320;
  const h = Math.sin(rad) * rampLength;
  const w = Math.cos(rad) * rampLength;

  return (
    <svg viewBox="0 0 400 240" className="w-full h-full">
      {/* Ramp */}
      <g transform={`translate(40, ${200 - h})`}>
        <path d={`M 0 0 L ${w} ${h} L 0 ${h} Z`} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
        
        {/* Ticker Timer at top */}
        <g transform="scale(0.3) translate(-100, -100)">
          <TickerTimerSVG vibrating={vibrating} />
        </g>

        {/* Ticker Tape */}
        <motion.line
          x1="0" y1="0" 
          x2={trolleyPos * w} y2={trolleyPos * h}
          stroke="#fff" strokeWidth="4" strokeDasharray="1 8"
          strokeDashoffset={vibrating ? -trolleyPos * 500 : 0}
        />
        
        {/* Trolley */}
        <motion.g 
          animate={{ x: trolleyPos * w, y: trolleyPos * h }}
          transition={{ duration: 0 }}
        >
          <g transform={`rotate(${angle}) translate(-30, -30)`}>
            <rect x="0" y="10" width="60" height="15" rx="2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
            <circle cx="15" cy="28" r="6" fill="#1e293b" />
            <circle cx="45" cy="28" r="6" fill="#1e293b" />
          </g>
        </motion.g>
      </g>
      
      {/* Bench */}
      <line x1="0" y1="200" x2="400" y2="200" stroke="#94a3b8" strokeWidth="4" />
    </svg>
  );
}

/**
 * Ticker Tape Section SVG
 */
function TickerTapeSegment({ acceleration = 1, totalWidth = 360 }) {
  const dots = [];
  const dt = 0.1; // time step
  for (let i = 0; i < 20; i++) {
    const t = i * dt;
    const x = 0.5 * acceleration * t * t * 100; // scaling factor
    if (x < totalWidth) dots.push(x);
  }

  return (
    <svg viewBox={`0 0 ${totalWidth} 40`} className="w-full bg-white border border-border rounded-lg shadow-inner">
       <line x1="0" y1="20" x2={totalWidth} y2="20" stroke="#f1f5f9" strokeWidth="20" />
       {dots.map((x, i) => (
         <circle key={i} cx={x} cy="20" r="1.5" fill="#1e293b" />
       ))}
       {/* Highlight 10-dot intervals */}
       {dots.length >= 10 && (
         <>
           <line x1={dots[0]} y1="5" x2={dots[9]} y2="5" stroke="#3b82f6" strokeWidth="2" />
           <text x={(dots[0]+dots[9])/2} y="35" textAnchor="middle" fontSize="8" fill="#3b82f6" fontWeight="bold">Interval 1</text>
         </>
       )}
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "The Run"     },
  { id: 4, label: "Analysis"    },
  { id: 5, label: "Graph"       },
  { id: 6, label: "Conclusion"  },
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

/* --- Materials --------------------------------------------- */
const MATERIALS = [
  {
    id: "tickertimer",
    name: "Ticker Timer",
    material: "Electromagnet, spring-loaded arm",
    reason: "A high-precision timing device. When connected to AC, it vibrates exactly 50 times per second (50Hz), creating dots on paper tape at constant 0.02s intervals.",
    tag: "Primary Instrument",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <TickerTimerSVG />,
  },
  {
    id: "tickertape",
    name: "Paper Ticker Tape",
    material: "White paper strip with carbon backing",
    reason: "Records the motion of the trolley. The spacing between the dots provides a permanent, measurable record of how far the trolley traveled in fixed time segments.",
    tag: "Data Record",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => (
      <div className="w-full h-10 bg-white border border-border rounded flex items-center px-4 overflow-hidden">
        <div className="flex gap-4">
           {[...Array(10)].map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-800" style={{ marginLeft: i * i * 2 }} />)}
        </div>
      </div>
    ),
  },
  {
    id: "trolley",
    name: "Dynamics Trolley",
    material: "Metal or plastic frame, friction-free wheels",
    reason: "The object under study. Its smooth bearings ensure that the only significant force acting on it is gravity (when on a ramp), leading to constant acceleration.",
    tag: "Moving Object",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => (
      <div className="w-40 h-16 bg-blue-500 rounded-lg relative border-2 border-blue-700">
        <div className="absolute -bottom-3 left-4 w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-600" />
        <div className="absolute -bottom-3 right-4 w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-600" />
      </div>
    ),
  },
  {
    id: "ramp",
    name: "Inclined Ramp",
    material: "Polished wood or aluminum",
    reason: "Allows gravity to accelerate the trolley. By adjusting the height (inclination), we can control the magnitude of the acceleration being measured.",
    tag: "Infrastructure",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <TrolleyRampSVG angle={15} trolleyPos={0.2} />,
  },
  {
    id: "powersupply",
    name: "AC Power Supply",
    material: "Transformer based low-voltage output",
    reason: "Provides a 12V AC signal. The 50Hz frequency of the mains electricity is what governs the 50 vibrations per second of the ticker timer.",
    tag: "Power Source",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => (
      <div className="w-32 h-32 bg-slate-800 rounded-xl border-2 border-slate-700 flex flex-col items-center justify-center gap-4">
        <div className="flex gap-4">
           <div className="w-4 h-4 rounded-full bg-red-500" />
           <div className="w-4 h-4 rounded-full bg-black border border-slate-600" />
        </div>
        <span className="text-[10px] font-bold text-sky-400 font-mono">12V ~ AC</span>
      </div>
    ),
  },
];

/* --- Main component ------------------------------------------ */
export default function AccelerationExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [rampAngle, setRampAngle]     = useState(10);
  const [isRunning, setIsRunning]     = useState(false);
  const [trolleyPos, setTrolleyPos]   = useState(0);
  const [trialDone, setTrialDone]     = useState(false);
  const [intervals, setIntervals]     = useState([]); // { d, v }
  const [acceleration, setAcceleration] = useState(0);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setRampAngle(10);
    setIsRunning(false);
    setTrolleyPos(0);
    setTrialDone(false);
    setIntervals([]);
    setAcceleration(0);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Simulation Logic
  useEffect(() => {
    let frame;
    if (isRunning) {
      const startTime = Date.now();
      const a = 9.8 * Math.sin((rampAngle * Math.PI) / 180); 
      
      const animate = () => {
        const now = Date.now();
        const t = (now - startTime) / 1000;
        const d = 0.5 * a * t * t;
        const totalDist = 2.0;
        const progress = d / totalDist;
        
        if (progress >= 1) {
          setTrolleyPos(1);
          setIsRunning(false);
          setTrialDone(true);
          
          const dt = 0.2; // time for 10 dots
          const pts = [];
          for (let i = 0; i < 5; i++) {
             const t1 = i * dt;
             const t2 = (i + 1) * dt;
             const d1 = 0.5 * a * t1 * t1;
             const d2 = 0.5 * a * t2 * t2;
             const intervalDist = (d2 - d1) * 100; // cm
             pts.push({ d: intervalDist, v: intervalDist / dt });
          }
          setIntervals(pts);
          setAcceleration(a);
        } else {
          setTrolleyPos(progress);
          frame = requestAnimationFrame(animate);
        }
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isRunning, rampAngle]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 4;
    if (step === 3) return trialDone;
    if (step === 4) return intervals.length > 0;
    return true;
  })();

  return (
    <ExperimentShell
      title="Determining Acceleration"
      subject="Physics · Mechanics"
      icon={Activity}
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
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Activity className="w-10 h-10 text-primary" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
                Physics · Linear Motion
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">
                Acceleration & Ticker Timers
              </h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Acceleration is the rate of change of velocity. In this lab, you will use a 
                <strong className="text-foreground"> ticker timer</strong> to track the motion of a trolley. 
                By analyzing the dots on the tape, you will calculate the initial velocity, final velocity, 
                and the constant acceleration provided by a ramp.
              </p>
            </motion.div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2">Definition</p>
                  <p className="text-xl font-extrabold font-heading text-primary">a = (v - u) / t</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Change in Velocity / Time taken</p>
               </div>
               <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2">Frequency</p>
                  <p className="text-xl font-extrabold font-heading text-primary">50 Hz = 0.02s</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Time between two adjacent dots</p>
               </div>
            </div>

            <p className="text-xs text-muted-foreground">Press <strong>Next</strong> to prepare your equipment.</p>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-5 w-full">
            <div className="text-center">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">Step 1 — Inventory</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Meet Your Equipment</h2>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {MATERIALS.map((m, i) => (
                <button key={m.id} onClick={() => setMaterialIdx(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    materialIdx === i ? "bg-primary text-white border-primary shadow-md" : "bg-card text-muted-foreground border-border hover:border-primary/30"
                  }`}>
                  {m.name.split(" ")[0]}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={materialIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-6 flex items-center justify-center" style={{ minHeight: 260 }}>
                  <div className="w-full max-w-[200px] mx-auto">
                    {React.createElement(MATERIALS[materialIdx].Component)}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-extrabold font-heading">{MATERIALS[materialIdx].name}</h3>
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 text-sm text-muted-foreground leading-relaxed">
                    {MATERIALS[materialIdx].reason}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center w-full">
            <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-4 flex flex-col items-center justify-center" style={{ minHeight: 320 }}>
              <TrolleyRampSVG angle={rampAngle} trolleyPos={0} />
              <div className="mt-6 w-full max-w-xs space-y-2">
                 <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>Ramp Inclination</span>
                    <span>{rampAngle}°</span>
                 </div>
                 <input type="range" min="5" max="30" step="5" value={rampAngle} onChange={e => setRampAngle(+e.target.value)} className="w-full accent-primary" />
              </div>
            </div>

            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">Step 2 — Assembly</span>
              <h2 className="text-2xl font-extrabold font-heading">Assemble the Apparatus</h2>
              <div className="space-y-2">
                {[
                  { label: "Set the ramp to the desired angle" },
                  { label: "Clamp the ticker timer at the top of the ramp" },
                  { label: "Thread the ticker tape through the timer" },
                  { label: "Connect the timer to the 12V AC power supply" },
                  { label: "Attach the end of the tape to the trolley" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                    setupPhase > i ? "border-green-400 bg-green-500/5" : setupPhase === i ? "border-primary/40 bg-primary/5" : "border-border opacity-50"
                  }`}>
                    <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                      setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-muted"
                    }`}>{setupPhase > i ? "✓" : i + 1}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
              {setupPhase < 5 && <Button onClick={() => setSetupPhase(p => p + 1)} className="w-full">Next Step</Button>}
            </div>
          </div>
        )}

        {/* ══ STEP 3: THE RUN ════════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-6 w-full text-center">
            <h2 className="text-2xl font-extrabold font-heading">Record the Motion</h2>
            <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-8 relative min-h-[300px] flex items-center justify-center">
               <TrolleyRampSVG angle={rampAngle} trolleyPos={trolleyPos} vibrating={isRunning} />
            </div>
            <Button onClick={() => { setIsRunning(true); setTrolleyPos(0); setTrialDone(false); }} disabled={isRunning} className="w-fit mx-auto px-12 h-12 text-lg gap-2">
              <Play className="w-5 h-5" /> Start Run
            </Button>
          </div>
        )}

        {/* ══ STEP 4: ANALYSIS ═══════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
             <div className="text-center">
               <h2 className="text-2xl font-extrabold font-heading">Ticker Tape Analysis</h2>
               <p className="text-sm text-muted-foreground">We measure the length of 10-dot intervals ($t = 0.2s$) to find velocity.</p>
             </div>
             <div className="p-4 rounded-2xl bg-muted/30 border border-border">
                <TickerTapeSegment acceleration={acceleration} totalWidth={600} />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-border overflow-hidden">
                   <table className="w-full text-xs">
                      <thead className="bg-muted/50 text-muted-foreground">
                         <tr>
                            <th className="px-4 py-3 text-left font-bold">Interval (0.2s)</th>
                            <th className="px-4 py-3 text-center font-bold">Dist (cm)</th>
                            <th className="px-4 py-3 text-center font-bold">Avg Vel (cm/s)</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                         {intervals.map((it, i) => (
                            <tr key={i} className="hover:bg-primary/5">
                               <td className="px-4 py-3 font-bold">#{i + 1}</td>
                               <td className="px-4 py-3 text-center tabular-nums">{it.d.toFixed(2)}</td>
                               <td className="px-4 py-3 text-center font-black text-primary tabular-nums">{it.v.toFixed(1)}</td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
                <div className="p-6 rounded-3xl bg-primary text-white shadow-xl shadow-primary/20 flex flex-col justify-center items-center">
                   <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-2">Calculated Acceleration</p>
                   <p className="text-4xl font-black font-heading">{(acceleration).toFixed(3)} <span className="text-lg">m/s²</span></p>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 5: GRAPH ══════════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-6 w-full">
             <div className="text-center">
               <h2 className="text-2xl font-extrabold font-heading">Velocity-Time Graph</h2>
               <p className="text-sm text-muted-foreground">The slope represents acceleration.</p>
             </div>
             <div className="bg-card border border-border rounded-3xl p-10 h-[400px] relative">
                <div className="absolute inset-16 border-l-2 border-b-2 border-slate-700">
                   <svg className="w-full h-full overflow-visible" style={{ position: 'absolute', top: 0, left: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <React.Fragment key={i}>
                           <line x1="0" y1={i * 20} x2="100" y2={i * 20} stroke="#e2e8f0" strokeWidth="0.5" />
                           <line x1={i * 20} y1="0" x2={i * 20} y2="100" stroke="#e2e8f0" strokeWidth="0.5" />
                        </React.Fragment>
                      ))}
                      {intervals.map((it, i) => {
                         const x = ( (i * 0.2 + 0.1) / 1.2 ) * 100;
                         const maxV = 250;
                         const y = 100 - (it.v / maxV) * 100;
                         if (isNaN(x) || isNaN(y)) return null;
                         return (
                           <motion.circle key={i} initial={{ r: 0 }} animate={{ r: 2 }} transition={{ delay: i * 0.2 }}
                             cx={x} cy={y} fill="#3b82f6" stroke="white" strokeWidth="0.5" />
                         );
                      })}
                      {acceleration > 0 && (
                        <motion.line 
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.8 }}
                          x1="0" y1="100" x2="100" y2={Math.max(0, 100 - ( (acceleration*100*1.2) / 250 * 100 ))} 
                          stroke="#3b82f6" strokeWidth="1"
                        />
                      )}
                   </svg>
                   <div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-muted-foreground">VELOCITY (cm/s)</div>
                   <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted-foreground">TIME (s)</div>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full text-center">
             <h2 className="text-3xl font-extrabold font-heading">Conclusion</h2>
             <div className="p-6 bg-card border border-border rounded-3xl">
                <p className="text-sm text-muted-foreground leading-relaxed">
                   By measuring the spacing between dots on the ticker tape, we successfully calculated the average velocity at regular time intervals. 
                   The linear increase in velocity confirms that the trolley was moving with <strong>constant acceleration</strong>.
                </p>
             </div>
             <Button onClick={reset} variant="outline" className="w-fit mx-auto gap-2">
               <RotateCcw className="w-4 h-4" /> Reset Lab
             </Button>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
