import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Activity, Scale, Weight
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Light Gate SVG
 */
function LightGateSVG({ active = false }) {
  return (
    <svg viewBox="0 0 100 120" className="w-full max-h-[120px]">
      <path d="M20 100 L20 20 L80 20 L80 100" fill="none" stroke="#334155" strokeWidth="8" strokeLinejoin="round" />
      <rect x="15" y="90" width="10" height="20" rx="1" fill="#1e293b" />
      <rect x="75" y="90" width="10" height="20" rx="1" fill="#1e293b" />
      <circle cx="20" cy="50" r="4" fill={active ? "#ef4444" : "#475569"} />
      <circle cx="80" cy="50" r="4" fill={active ? "#ef4444" : "#475569"} />
      {active && <line x1="20" y1="50" x2="80" y2="50" stroke="#ef4444" strokeWidth="1" strokeDasharray="2 2" />}
      <circle cx="50" cy="30" r="3" fill={active ? "#22c55e" : "#475569"} />
    </svg>
  );
}

/**
 * Pulley and Bench SVG
 */
function PulleySystemSVG({ trolleyPos = 0, massCount = 1, isMoving = false }) {
  const trolleyX = 40 + trolleyPos * 240;
  const hangingY = 140 + (trolleyPos * 60);

  return (
    <svg viewBox="0 0 400 240" className="w-full h-full">
      <rect x="0" y="130" width="340" height="10" fill="#94a3b8" />
      <rect x="330" y="130" width="10" height="100" fill="#94a3b8" />
      <circle cx="340" cy="130" r="12" fill="#475569" stroke="#1e293b" strokeWidth="2" />
      
      <g transform="translate(100, 70) scale(0.5)">
        <LightGateSVG active={trolleyX > 90 && trolleyX < 110} />
      </g>
      <g transform="translate(250, 70) scale(0.5)">
        <LightGateSVG active={trolleyX > 240 && trolleyX < 260} />
      </g>

      <path 
        d={`M ${trolleyX + 60} 120 L 340 120 Q 352 120 352 130 L 352 ${hangingY}`} 
        fill="none" stroke="#64748b" strokeWidth="1.5" 
      />
      
      <g transform={`translate(${trolleyX}, 105)`}>
        <rect x="0" y="0" width="60" height="20" rx="2" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="15" cy="22" r="6" fill="#1e293b" />
        <circle cx="45" cy="22" r="6" fill="#1e293b" />
        <rect x="25" y="-20" width="10" height="20" fill="#1e293b" />
      </g>
      
      <g transform={`translate(340, ${hangingY})`}>
        {Array.from({ length: Math.max(1, massCount) }).map((_, i) => (
          <rect key={i} x="-12" y={i * 8} width="24" height="6" rx="1" fill="#334155" stroke="#1e293b" strokeWidth="1" />
        ))}
      </g>
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "Experiment"  },
  { id: 4, label: "Data"        },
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
    id: "trolley",
    name: "Dynamics Trolley",
    material: "Low-friction chassis",
    reason: "Represents the mass ($m$) in the formula $F=ma$. Its low-friction bearings ensure that the hanging weight provides the primary accelerating force.",
    tag: "System Mass",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <PulleySystemSVG trolleyPos={0} massCount={1} />,
  },
  {
    id: "masses",
    name: "Slotted Masses",
    material: "Brass weights",
    reason: "Used to vary the accelerating force ($F$). Each 100g mass provides a weight force of approximately 0.98 Newtons.",
    tag: "Force Source",
    tagColor: "text-slate-700 bg-slate-500/10 border-slate-500/20",
    Component: () => (
      <div className="flex flex-col items-center gap-1">
         {[...Array(4)].map((_, i) => <div key={i} className="w-16 h-4 bg-slate-400 rounded-sm border border-slate-600" />)}
      </div>
    ),
  },
];

/* --- Main component ------------------------------------------ */
export default function NewtonsSecondLawExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [hangingMass, setHangingMass] = useState(0.1); 
  const [trials, setTrials]           = useState([]); 
  const [isRunning, setIsRunning]     = useState(false);
  const [trolleyPos, setTrolleyPos]   = useState(0);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setHangingMass(0.1);
    setTrials([]);
    setIsRunning(false);
    setTrolleyPos(0);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Simulation Logic
  useEffect(() => {
    let frame;
    if (isRunning) {
      const startTime = Date.now();
      const m_trolley = 0.5; 
      const m_total = m_trolley + hangingMass;
      const force = hangingMass * 9.8;
      const a = force / m_total;
      
      const animate = () => {
        const now = Date.now();
        const t = (now - startTime) / 1000;
        const d = 0.5 * a * t * t;
        const totalDist = 2.0;
        const progress = d / totalDist;
        
        if (progress >= 1) {
          setTrolleyPos(1);
          setIsRunning(false);
          const noise = 1 + (Math.random() - 0.5) * 0.05; 
          const finalAccel = a * noise;
          setTrials(prev => [...prev, { force, acceleration: finalAccel, mass: hangingMass }]);
        } else {
          setTrolleyPos(progress);
          frame = requestAnimationFrame(animate);
        }
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isRunning, hangingMass]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 4;
    if (step === 3) return trials.length >= 3;
    return true;
  })();

  return (
    <ExperimentShell
      title="Newton's Second Law"
      subject="Physics · Dynamics"
      icon={Weight}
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
                <Weight className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">Verifying F = ma</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Explore how force affects acceleration. Newton's Second Law states that acceleration is directly proportional to net force.
              </p>
            </motion.div>
            <div className="w-full max-w-md mx-auto p-6 rounded-3xl bg-primary text-white shadow-xl">
               <p className="text-5xl font-black font-heading tracking-tight text-center">F = m × a</p>
            </div>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-5 w-full text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Meet Your Equipment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center max-w-4xl mx-auto">
                <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-10 flex items-center justify-center min-h-[280px]">
                  <PulleySystemSVG trolleyPos={0} massCount={1} />
                </div>
                <div className="text-left space-y-4">
                  <h3 className="text-2xl font-extrabold font-heading">The Experimental Setup</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    We use a dynamics trolley and hanging masses to investigate the relationship between force and acceleration.
                  </p>
                </div>
            </div>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center w-full">
            <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-6 flex flex-col items-center justify-center min-h-[320px]">
               <PulleySystemSVG trolleyPos={0} massCount={Math.round(hangingMass * 10)} />
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Prepare Apparatus</h2>
              <div className="space-y-2">
                {["Level the bench", "Align light gates", "Fix pulley", "Connect string", "Check alignment"].map((item, i) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                    setupPhase > i ? "border-green-400 bg-green-500/5" : setupPhase === i ? "border-primary/40 bg-primary/5" : "border-border opacity-50"
                  }`}>
                    <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                      setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-muted"
                    }`}>{setupPhase > i ? "✓" : i + 1}</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              {setupPhase < 5 && <Button onClick={() => setSetupPhase(p => p + 1)} className="w-full">Next Step</Button>}
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-6 w-full text-center">
            <h2 className="text-2xl font-extrabold font-heading">Conduct Trials</h2>
            <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-10 relative overflow-hidden">
               <PulleySystemSVG trolleyPos={trolleyPos} massCount={Math.round(hangingMass * 10)} isMoving={isRunning} />
            </div>
            <div className="max-w-md mx-auto w-full space-y-4">
               <div className="p-4 bg-card border border-border rounded-2xl flex justify-between items-center">
                  <span className="text-xs font-bold">Force: {(hangingMass * 9.8).toFixed(2)}N</span>
                  <input type="range" min="0.1" max="0.5" step="0.1" value={hangingMass} onChange={e => setHangingMass(+e.target.value)} disabled={isRunning} className="accent-primary" />
               </div>
               <Button onClick={() => { setIsRunning(true); setTrolleyPos(0); }} disabled={isRunning} className="w-full h-12 gap-2 text-lg">
                  <Play className="w-5 h-5" /> Launch Trolley
               </Button>
               <p className="text-xs text-muted-foreground">{trials.length} trials completed</p>
            </div>
          </div>
        )}

        {/* ══ STEP 4: DATA TABLE ═════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto">
             <h2 className="text-2xl font-extrabold font-heading text-center">Experimental Records</h2>
             <div className="rounded-3xl border border-border overflow-hidden bg-card shadow-sm">
                <table className="w-full text-sm">
                   <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                         <th className="px-6 py-4 text-left font-bold">Trial #</th>
                         <th className="px-6 py-4 text-center font-bold">Force (N)</th>
                         <th className="px-6 py-4 text-center font-bold">Accel (m/s²)</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-border">
                      {trials.map((t, i) => (
                        <tr key={i} className="hover:bg-primary/5">
                           <td className="px-6 py-4 font-bold">Trial {i + 1}</td>
                           <td className="px-6 py-4 text-center tabular-nums">{t.force.toFixed(2)}</td>
                           <td className="px-6 py-4 text-center tabular-nums font-black text-primary">{t.acceleration.toFixed(3)}</td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* ══ STEP 5: GRAPH ══════════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-6 w-full">
             <h2 className="text-2xl font-extrabold font-heading text-center">Force vs Acceleration Graph</h2>
             <div className="bg-card border border-border rounded-3xl p-10 h-[400px] relative shadow-inner">
                <div className="absolute inset-16 border-l-2 border-b-2 border-slate-700">
                   <svg className="w-full h-full overflow-visible" style={{ position: 'absolute', top: 0, left: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <React.Fragment key={i}>
                           <line x1="0" y1={i * 20} x2="100" y2={i * 20} stroke="#f1f5f9" strokeWidth="0.5" />
                           <line x1={i * 20} y1="0" x2={i * 20} y2="100" stroke="#f1f5f9" strokeWidth="0.5" />
                        </React.Fragment>
                      ))}
                      {trials.map((t, i) => {
                         const x = (t.acceleration / 8) * 100; 
                         const y = 100 - (t.force / 6) * 100;
                         if (isNaN(x) || isNaN(y)) return null;
                         return (
                           <motion.circle key={i} initial={{ r: 0 }} animate={{ r: 2 }} transition={{ delay: i * 0.2 }}
                             cx={x} cy={y} fill="hsl(160, 63%, 32%)" stroke="white" strokeWidth="0.5" />
                         );
                      })}
                      {trials.length >= 2 && (
                        <motion.line 
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.8 }}
                          x1="0" y1="100" x2="100" y2={Math.max(0, 100 - (( (trials[trials.length-1].acceleration/8) * (trials[trials.length-1].force / trials[trials.length-1].acceleration) ) / 6) * 100)}
                          stroke="hsl(160, 63%, 32%)" strokeWidth="1" strokeDasharray="2 1" opacity="0.6"
                        />
                      )}
                   </svg>
                   <div className="absolute -left-14 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Applied Force (N)</div>
                   <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Acceleration (m/s²)</div>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full text-center">
             <h2 className="text-3xl font-extrabold font-heading text-primary">Verification Complete</h2>
             <div className="p-6 bg-card border border-border rounded-3xl">
                <p className="text-sm text-muted-foreground leading-relaxed">
                   By observing that acceleration changes in direct response to the applied force, we have successfully verified Newton's Second Law of Motion ($F = ma$).
                </p>
             </div>
             <Button onClick={reset} variant="outline" className="w-fit mx-auto gap-2">
               <RotateCcw className="w-4 h-4" /> Reset Experiment
             </Button>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
