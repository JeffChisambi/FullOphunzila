import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Target, MousePointer2, Scale, Sliders
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Meter Rule SVG
 */
function MeterRuleSVG({ angle = 0, weights = [] }) {
  return (
    <motion.g animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 40, damping: 12 }} style={{ originX: "250px", originY: "155px" }}>
      {/* Rule Body */}
      <rect x="50" y="150" width="400" height="10" rx="1" fill="#fde68a" stroke="#d97706" strokeWidth="1" />
      
      {/* Markings */}
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={i} transform={`translate(${50 + i * 40}, 150)`}>
          <line x1="0" y1="0" x2="0" y2="5" stroke="#92400e" strokeWidth="1" />
          <text y="15" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#92400e">{i * 10}</text>
        </g>
      ))}

      {/* Weights hanging */}
      {weights.map((w, i) => (
        <g key={i} transform={`translate(${50 + (w.pos * 4)}, 160)`}>
           {/* Thread */}
           <line x1="0" y1="0" x2="0" y2="20" stroke="#475569" strokeWidth="1" />
           {/* Mass */}
           <rect x="-10" y="20" width="20" height={w.mass / 2} rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
           <text y={25 + w.mass/4} textAnchor="middle" fontSize="6" fill="#fff" fontWeight="bold">{w.mass}g</text>
        </g>
      ))}
    </motion.g>
  );
}

/**
 * Pivot / Knife Edge
 */
function PivotSVG() {
  return (
    <g transform="translate(250, 160)">
       <path d="M-15 40 L15 40 L0 0 Z" fill="#334155" stroke="#0f172a" strokeWidth="2" />
       <rect x="-20" y="40" width="40" height="5" fill="#1e293b" />
    </g>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "Experiment"  },
  { id: 4, label: "Data"        },
  { id: 5, label: "Analysis"    },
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
    id: "rule",
    name: "Meter Rule",
    material: "Uniform wooden scale",
    reason: "A rigid body that can rotate about a pivot. Its uniform density ensures the weight acts at the 50cm mark, which we use as our pivot point to cancel out the rule's own weight.",
    tag: "The Lever",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <div className="w-48 h-4 bg-amber-200 border-2 border-amber-600 rounded" />,
  },
  {
    id: "masses",
    name: "Slotted Masses",
    material: "Steel weights (50g - 200g)",
    reason: "Provide the downward forces (Weight = mass x g). By placing them at different distances from the pivot, we create different turning effects called moments.",
    tag: "Forces",
    tagColor: "text-blue-700 bg-blue-500/10 border-blue-500/20",
    Component: () => (
      <div className="flex gap-2 items-end">
        <div className="w-6 h-8 bg-slate-800 rounded flex items-center justify-center text-[10px] text-white font-bold">100g</div>
        <div className="w-6 h-12 bg-slate-900 rounded flex items-center justify-center text-[10px] text-white font-bold">200g</div>
      </div>
    ),
  },
  {
    id: "pivot",
    name: "Knife Edge",
    material: "Hardwood or metal wedge",
    reason: "Acts as the fulcrum. It provides a sharp, low-friction point of rotation, allowing for precise determination of the balance point.",
    tag: "Fulcrum",
    tagColor: "text-slate-700 bg-slate-500/10 border-slate-500/20",
    Component: () => <div className="w-10 h-10 border-l-[20px] border-r-[20px] border-b-[30px] border-l-transparent border-r-transparent border-b-slate-700" />,
  },
];

/* --- Main component ------------------------------------------ */
export default function MomentsExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  
  // Experiment State
  const [leftMass, setLeftMass]   = useState(100);
  const [leftDist, setLeftDist]   = useState(30);  // Distance from 50cm mark (pos 20)
  const [rightMass, setRightMass] = useState(100);
  const [rightDist, setRightDist] = useState(30);  // Distance from 50cm mark (pos 80)
  
  const [trials, setTrials]       = useState([]);
  const [isBalanced, setIsBalanced] = useState(false);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setLeftMass(100);
    setLeftDist(30);
    setRightMass(100);
    setRightDist(30);
    setTrials([]);
    setIsBalanced(false);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Moments Calculation
  const leftMoment  = leftMass * leftDist;
  const rightMoment = rightMass * rightDist;
  const netMoment   = rightMoment - leftMoment;
  const tiltAngle   = Math.max(-15, Math.min(15, netMoment / 500));
  
  useEffect(() => {
    setIsBalanced(Math.abs(netMoment) < 5);
  }, [netMoment]);

  const recordTrial = () => {
    if (isBalanced) {
      setTrials([...trials, { 
        w1: leftMass, d1: leftDist, m1: leftMoment,
        w2: rightMass, d2: rightDist, m2: rightMoment 
      }]);
    }
  };

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return trials.length >= 3;
    return true;
  })();

  return (
    <ExperimentShell
      title="Principle of Moments"
      subject="Physics · Mechanics"
      icon={Scale}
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
              <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <Scale className="w-10 h-10" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">Law of the Lever</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                The **Principle of Moments** states that when an object is in equilibrium, the sum of the 
                clockwise moments about a pivot is equal to the sum of the anticlockwise moments.
              </p>
            </motion.div>
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex items-center gap-4 text-left">
               <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 font-black">τ</div>
               <p className="text-xs font-bold text-primary uppercase tracking-widest">Moment = Force × Perpendicular Distance</p>
            </div>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-8 w-full text-center">
            <h2 className="text-2xl font-extrabold font-heading">Equipment Required</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
               {MATERIALS.map((m, i) => (
                 <div key={m.id} className="p-6 rounded-[40px] bg-white border-2 border-slate-100 flex flex-col items-center gap-4 shadow-sm hover:shadow-xl transition-all">
                    <div className="h-32 flex items-center justify-center">
                       {React.createElement(m.Component)}
                    </div>
                    <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">{m.name}</h3>
                    <p className="text-[10px] text-slate-500 leading-tight">{m.reason}</p>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center w-full">
            <div className="rounded-[40px] bg-slate-900 p-10 h-[400px] relative flex items-center justify-center overflow-hidden shadow-2xl">
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
               
               <svg viewBox="0 0 500 300" className="w-full h-full">
                  {setupPhase >= 1 && <PivotSVG />}
                  {setupPhase >= 2 && (
                    <motion.g initial={{ y: -100 }} animate={{ y: 0 }}>
                       <MeterRuleSVG angle={0} />
                    </motion.g>
                  )}
                  {setupPhase >= 3 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                       <circle cx="250" cy="155" r="4" fill="#ef4444" />
                       <text x="250" y="140" textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">CENTER OF MASS</text>
                    </motion.g>
                  )}
               </svg>
            </div>

            <div className="space-y-6">
               <h2 className="text-3xl font-black font-heading text-slate-900 leading-tight">Balancing the Beam</h2>
               <div className="space-y-3">
                  {[
                    "Place the Knife Edge on the center of the lab bench.",
                    "Position the Meter Rule so it pivots at the 50cm mark.",
                    "Ensure the empty rule is perfectly horizontal (balanced).",
                  ].map((item, i) => (
                    <div key={i} className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all ${
                      setupPhase > i ? "border-green-400 bg-green-50" : setupPhase === i ? "border-primary/40 bg-white shadow-xl" : "border-slate-100 opacity-40"
                    }`}>
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-black ${
                        setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-slate-100 text-slate-300"
                      }`}>
                         {setupPhase > i ? "✓" : i + 1}
                      </div>
                      <p className="text-sm font-bold text-slate-800">{item}</p>
                    </div>
                  ))}
               </div>
               <Button onClick={() => setSetupPhase(p => p + 1)} disabled={setupPhase >= 3} className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-xl shadow-primary/20">
                  {setupPhase < 3 ? "Complete Next Step" : "Rule is Level"}
               </Button>
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="text-center max-w-xl mx-auto">
               <h2 className="text-2xl font-extrabold font-heading text-slate-900 uppercase">Equilibrium Test</h2>
               <p className="text-sm text-slate-500 font-medium">Adjust the weights and distances until the meter rule is perfectly horizontal.</p>
            </div>

            <div className="relative w-full h-[450px] bg-slate-900 rounded-[50px] shadow-2xl flex flex-col items-center justify-center overflow-hidden">
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
               
               {/* Spirit Level / Balance Indicator */}
               <div className="absolute top-10 flex flex-col items-center">
                  <div className="w-48 h-8 rounded-full bg-slate-800 border-2 border-white/20 flex items-center px-1 overflow-hidden">
                     <motion.div 
                        animate={{ x: tiltAngle * 3 }}
                        className={`h-6 w-12 rounded-full border border-white/40 shadow-inner ${isBalanced ? "bg-green-500/50" : "bg-primary/50"}`}
                     />
                  </div>
                  <span className="text-[10px] font-black text-white/40 uppercase mt-2">Balance Indicator</span>
               </div>

               <svg viewBox="0 0 500 300" className="w-full h-full overflow-visible">
                  <PivotSVG />
                  <MeterRuleSVG 
                    angle={tiltAngle} 
                    weights={[
                      { pos: 50 - leftDist, mass: leftMass },
                      { pos: 50 + rightDist, mass: rightMass }
                    ]} 
                  />
               </svg>

               {/* Controls */}
               <div className="absolute bottom-6 w-full px-10 flex gap-6">
                  <div className="flex-1 p-6 rounded-[35px] bg-white/5 backdrop-blur-md border border-white/10 space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-primary uppercase">Left Side (Anticlockwise)</span>
                        <span className="text-xs font-bold text-white">{leftMoment} g·cm</span>
                     </div>
                     <div className="space-y-4">
                        <div className="flex items-center gap-4">
                           <span className="w-12 text-[10px] font-bold text-slate-400">MASS</span>
                           <input type="range" min="50" max="250" step="50" value={leftMass} onChange={e => setLeftMass(Number(e.target.value))} className="flex-1 accent-primary" />
                           <span className="w-12 text-right text-xs font-bold text-white">{leftMass}g</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <span className="w-12 text-[10px] font-bold text-slate-400">DIST</span>
                           <input type="range" min="5" max="45" value={leftDist} onChange={e => setLeftDist(Number(e.target.value))} className="flex-1 accent-primary" />
                           <span className="w-12 text-right text-xs font-bold text-white">{leftDist}cm</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex flex-col justify-center gap-4">
                     <Button onClick={recordTrial} disabled={!isBalanced} className={`h-16 w-16 rounded-full shadow-2xl transition-all ${isBalanced ? "bg-green-500 hover:bg-green-600 scale-110" : "bg-slate-700 opacity-50"}`}>
                        <CheckCircle2 className="w-8 h-8 text-white" />
                     </Button>
                     <div className="text-center">
                        <span className="text-3xl font-black text-white">{trials.length}</span>
                        <p className="text-[8px] font-black text-slate-500 uppercase">Trials</p>
                     </div>
                  </div>

                  <div className="flex-1 p-6 rounded-[35px] bg-white/5 backdrop-blur-md border border-white/10 space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-blue-400 uppercase">Right Side (Clockwise)</span>
                        <span className="text-xs font-bold text-white">{rightMoment} g·cm</span>
                     </div>
                     <div className="space-y-4">
                        <div className="flex items-center gap-4">
                           <span className="w-12 text-[10px] font-bold text-slate-400">MASS</span>
                           <input type="range" min="50" max="250" step="50" value={rightMass} onChange={e => setRightMass(Number(e.target.value))} className="flex-1 accent-blue-500" />
                           <span className="w-12 text-right text-xs font-bold text-white">{rightMass}g</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <span className="w-12 text-[10px] font-bold text-slate-400">DIST</span>
                           <input type="range" min="5" max="45" value={rightDist} onChange={e => setRightDist(Number(e.target.value))} className="flex-1 accent-blue-500" />
                           <span className="w-12 text-right text-xs font-bold text-white">{rightDist}cm</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* ══ STEP 4: DATA TABLE ═════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
             <div className="text-center">
                <h2 className="text-3xl font-black font-heading text-slate-900 uppercase">Observations</h2>
                <div className="w-20 h-1.5 bg-primary mx-auto mt-2 rounded-full" />
             </div>
             
             <div className="rounded-[40px] border-4 border-slate-900 bg-white overflow-hidden shadow-2xl">
                <table className="w-full text-sm">
                   <thead className="bg-slate-900 text-white">
                      <tr>
                         <th rowSpan={2} className="px-6 py-4 border-r border-slate-800 uppercase tracking-widest text-[10px]">Trial</th>
                         <th colSpan={2} className="px-6 py-2 border-b border-slate-800 bg-amber-600/20 uppercase tracking-widest text-[10px]">Anticlockwise (Left)</th>
                         <th colSpan={2} className="px-6 py-2 border-b border-slate-800 bg-blue-600/20 uppercase tracking-widest text-[10px]">Clockwise (Right)</th>
                         <th rowSpan={2} className="px-6 py-4 border-l border-slate-800 uppercase tracking-widest text-[10px]">Result</th>
                      </tr>
                      <tr>
                         <th className="px-4 py-2 text-[10px] font-bold uppercase opacity-60 italic">W₁ (g) × d₁ (cm)</th>
                         <th className="px-4 py-2 text-[10px] font-bold uppercase">Moment (g·cm)</th>
                         <th className="px-4 py-2 text-[10px] font-bold uppercase opacity-60 italic">W₂ (g) × d₂ (cm)</th>
                         <th className="px-4 py-2 text-[10px] font-bold uppercase">Moment (g·cm)</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 text-center font-bold">
                      {trials.map((t, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                           <td className="px-6 py-5 text-slate-400 font-black border-r">#{i+1}</td>
                           <td className="px-4 py-5 text-slate-600">{t.w1} × {t.d1}</td>
                           <td className="px-4 py-5 text-primary text-lg font-black">{t.m1}</td>
                           <td className="px-4 py-5 text-slate-600">{t.w2} × {t.d2}</td>
                           <td className="px-4 py-5 text-blue-600 text-lg font-black">{t.m2}</td>
                           <td className="px-6 py-5 border-l">
                              <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-[10px] font-black uppercase">Equilibrium</span>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* ══ STEP 5: ANALYSIS ═══════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-10 w-full max-w-4xl mx-auto">
             <div className="text-center">
                <h2 className="text-3xl font-black font-heading text-slate-900">Law Verification</h2>
                <p className="text-slate-500 font-bold">Sum of Moments Analysis</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-10 rounded-[45px] bg-slate-950 text-white relative overflow-hidden flex flex-col items-center justify-center border-b-8 border-slate-900">
                   <div className="absolute top-6 left-10 text-[10px] font-black text-primary uppercase tracking-widest opacity-50">Total Left Moments</div>
                   <div className="text-6xl font-black font-heading text-primary">
                      {trials.reduce((acc, t) => acc + t.m1, 0)}
                   </div>
                   <div className="mt-2 text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">g · cm</div>
                </div>
                <div className="p-10 rounded-[45px] bg-slate-950 text-white relative overflow-hidden flex flex-col items-center justify-center border-b-8 border-slate-900">
                   <div className="absolute top-6 left-10 text-[10px] font-black text-blue-500 uppercase tracking-widest opacity-50">Total Right Moments</div>
                   <div className="text-6xl font-black font-heading text-blue-500">
                      {trials.reduce((acc, t) => acc + t.m2, 0)}
                   </div>
                   <div className="mt-2 text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">g · cm</div>
                </div>
             </div>

             <div className="p-10 rounded-[40px] bg-green-50 border-2 border-green-100 text-center">
                <h3 className="text-xl font-black text-green-900 mb-2 uppercase tracking-tight">Experimental Accuracy</h3>
                <div className="flex items-center justify-center gap-10">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black text-green-600 uppercase">Clockwise Στ</span>
                      <span className="text-2xl font-black text-green-900">{(trials.reduce((acc, t) => acc + t.m2, 0) / trials.length || 0).toFixed(1)}</span>
                   </div>
                   <div className="text-4xl text-green-300 font-light">≈</div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black text-green-600 uppercase">Anticlockwise Στ</span>
                      <span className="text-2xl font-black text-green-900">{(trials.reduce((acc, t) => acc + t.m1, 0) / trials.length || 0).toFixed(1)}</span>
                   </div>
                </div>
                <p className="text-xs text-green-700 font-bold mt-6 italic">
                  "Since the sums are approximately equal for every trial, the Principle of Moments is verified."
                </p>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full text-center">
             <div className="w-24 h-24 rounded-[35px] bg-primary flex items-center justify-center mx-auto text-white shadow-2xl rotate-3">
                <Scale className="w-12 h-12" />
             </div>
             <div className="space-y-4">
                <h2 className="text-5xl font-black font-heading text-slate-900 uppercase">Verification Complete</h2>
                <p className="text-xl text-slate-500 font-bold">The balance of moments is the foundation of structural engineering.</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {[
                   { title: "Turning Effect", desc: "A larger mass can be balanced by a smaller mass if the smaller mass is further from the pivot.", icon: "🔄" },
                   { title: "Center of Gravity", desc: "By pivoting at 50cm, the rule's own weight creates zero moment because its distance is zero.", icon: "📍" },
                   { title: "Equilibrium", desc: "No net rotation occurs when clockwise moments exactly cancel anticlockwise moments.", icon: "⚖️" }
                ].map((item, i) => (
                  <div key={i} className="p-8 rounded-[40px] border-2 border-slate-100 bg-white shadow-sm flex flex-col gap-4">
                     <span className="text-4xl">{item.icon}</span>
                     <div>
                        <h4 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-1">{item.title}</h4>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
                     </div>
                  </div>
                ))}
             </div>

             <Button onClick={reset} className="w-fit mx-auto h-16 px-12 rounded-[30px] bg-slate-900 text-white text-xl font-black shadow-2xl active:scale-95 transition-all">
                Restart Laboratory
             </Button>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
