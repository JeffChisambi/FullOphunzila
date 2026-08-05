import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Target, MousePointer2, Pin
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Retort Stand SVG
 */
function RetortStandSVG({ showPin = true }) {
  return (
    <svg viewBox="0 0 100 300" className="w-full h-full">
      {/* Base */}
      <rect x="10" y="280" width="80" height="15" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="2" />
      {/* Vertical Rod */}
      <rect x="45" y="20" width="10" height="260" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
      {/* The Boss Head / Clamp */}
      <rect x="40" y="80" width="20" height="15" rx="2" fill="#1e293b" />
      {/* The Pin */}
      {showPin && (
        <g transform="translate(60, 87)">
           <line x1="0" y1="0" x2="60" y2="0" stroke="#f1f5f9" strokeWidth="3" />
           <circle cx="0" cy="0" r="4" fill="#1e293b" />
        </g>
      )}
    </svg>
  );
}

/**
 * Plumb Line SVG
 */
function PlumbLineSVG({ angle = 0 }) {
  return (
    <motion.g animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 50, damping: 10 }}>
       {/* String */}
       <line x1="0" y1="0" x2="0" y2="150" stroke="#64748b" strokeWidth="1.5" />
       {/* Plumb Bob */}
       <path d="M-6 150 L6 150 L0 170 Z" fill="#334155" stroke="#0f172a" strokeWidth="1" />
       <circle cx="0" cy="150" r="6" fill="#334155" stroke="#0f172a" strokeWidth="1" />
    </motion.g>
  );
}

/**
 * Irregular Lamina SVG
 */
function LaminaSVG({ holes = [], lines = [], cogPoint = null, selectedHole = null }) {
  // A fixed irregular shape path
  const path = "M 40,40 C 100,20 180,60 160,120 C 140,180 200,220 140,260 C 80,300 20,240 40,160 C 60,120 20,80 40,40";
  
  return (
    <svg viewBox="0 0 250 320" className="overflow-visible drop-shadow-2xl">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
          <feOffset dx="2" dy="2" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.5" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* The Lamina Body */}
      <path d={path} fill="#fde68a" stroke="#d97706" strokeWidth="3" filter="url(#shadow)" />
      
      {/* Chalk Lines */}
      {lines.map((line, i) => (
        <motion.line key={i} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
          stroke="#475569" strokeWidth="2" strokeDasharray="5 5" opacity="0.6" />
      ))}

      {/* Holes */}
      {holes.map((h, i) => (
        <g key={i} className="cursor-pointer" transform={`translate(${h.x}, ${h.y})`}>
          <circle r="6" fill="#fff" stroke="#d97706" strokeWidth="1.5" />
          <circle r="2" fill="#d97706" />
          {selectedHole === i && (
            <motion.circle r="12" stroke="#ef4444" strokeWidth="2" fill="none" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity }} />
          )}
        </g>
      ))}

      {/* The Resulting CoG */}
      {cogPoint && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transform={`translate(${cogPoint.x}, ${cogPoint.y})`}>
           <circle r="8" fill="#ef4444" stroke="white" strokeWidth="2" />
           <path d="M-12 0 L12 0 M0 -12 L0 12" stroke="white" strokeWidth="2" />
           <text y="25" textAnchor="middle" fontSize="12" fontWeight="black" fill="#ef4444">COG</text>
        </motion.g>
      )}
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "Experiment"  },
  { id: 4, label: "Result"      },
  { id: 5, label: "Verification"},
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

const HOLES = [
  { x: 55,  y: 45,  label: "Point A" },
  { x: 155, y: 75,  label: "Point B" },
  { x: 75,  y: 260, label: "Point C" },
];

const COG_POINT = { x: 100, y: 155 }; // Approximate intersection

/* --- Materials --------------------------------------------- */
const MATERIALS = [
  {
    id: "lamina",
    name: "Irregular Lamina",
    material: "Stiff cardboard or acrylic",
    reason: "An object with an irregular mass distribution. Because its shape is not uniform, its center of gravity cannot be guessed easily and must be found experimentally.",
    tag: "The Subject",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <div className="scale-50"><LaminaSVG holes={HOLES} /></div>,
  },
  {
    id: "plumbline",
    name: "Plumb Line",
    material: "Silk thread and lead weight",
    reason: "Always hangs perfectly vertical due to gravity. By hanging it from the same pivot as the lamina, we establish a vertical line that MUST pass through the CoG.",
    tag: "Reference",
    tagColor: "text-blue-700 bg-blue-500/10 border-blue-500/20",
    Component: () => <div className="scale-75"><PlumbLineSVG /></div>,
  },
  {
    id: "stand",
    name: "Retort Stand & Pin",
    material: "Cast iron and steel rod",
    reason: "Provides a stable, frictionless pivot. The lamina must be free to swing so that it can settle at its lowest potential energy state.",
    tag: "Infrastructure",
    tagColor: "text-slate-700 bg-slate-500/10 border-slate-500/20",
    Component: () => <div className="scale-50"><RetortStandSVG /></div>,
  },
];

/* --- Main component ------------------------------------------ */
export default function CenterOfGravityExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [selectedHoleIdx, setSelectedHoleIdx] = useState(null);
  const [isSwinging, setIsSwinging]   = useState(false);
  const [swingAngle, setSwingAngle]   = useState(0);
  const [drawnLines, setDrawnLines]   = useState([]); // { x1, y1, x2, y2 }
  const [showCog, setShowCog]         = useState(false);
  const [isBalancing, setIsBalancing] = useState(false);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setSelectedHoleIdx(null);
    setIsSwinging(false);
    setSwingAngle(0);
    setDrawnLines([]);
    setShowCog(false);
    setIsBalancing(false);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Swing Logic
  useEffect(() => {
    if (selectedHoleIdx !== null && !isSwinging) {
      setIsSwinging(true);
      // Determine settle angle based on CoG position relative to hole
      const hole = HOLES[selectedHoleIdx];
      const dx = COG_POINT.x - hole.x;
      const dy = COG_POINT.y - hole.y;
      const targetAngle = -Math.atan2(dx, dy) * (180 / Math.PI);
      
      setSwingAngle(targetAngle);
      const timer = setTimeout(() => setIsSwinging(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [selectedHoleIdx]);

  const addLine = () => {
    if (selectedHoleIdx === null) return;
    const hole = HOLES[selectedHoleIdx];
    // Calculate a line passing through hole and CoG, extending to edges
    const dx = COG_POINT.x - hole.x;
    const dy = COG_POINT.y - hole.y;
    const line = {
      x1: hole.x - dx * 1.5,
      y1: hole.y - dy * 1.5,
      x2: hole.x + dx * 2.5,
      y2: hole.y + dy * 2.5
    };
    if (!drawnLines.some(l => l.y2 === line.y2)) {
      setDrawnLines([...drawnLines, line]);
    }
  };

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return drawnLines.length >= 2;
    return true;
  })();

  return (
    <ExperimentShell
      title="Centre of Gravity"
      subject="Physics · Mechanics"
      icon={Target}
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
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <Target className="w-10 h-10" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">Centre of Gravity</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                The Centre of Gravity (CoG) is the point where the entire weight of an object appears to act. 
                For symmetrical objects, it's at the geometric centre. For <strong className="text-foreground">irregular shapes</strong>, 
                we use the plumb-line method to find it.
              </p>
            </motion.div>
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 text-xs font-bold uppercase tracking-widest text-primary">
               Stability and Equilibrium Investigation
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
                    <div className="h-40 flex items-center justify-center">
                       {React.createElement(m.Component)}
                    </div>
                    <div>
                       <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-1">{m.name}</h3>
                       <p className="text-[11px] text-slate-500 leading-tight">{m.reason}</p>
                    </div>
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
               
               <svg viewBox="0 0 400 300" className="w-full h-full">
                  {/* Stand */}
                  {setupPhase >= 1 && (
                    <motion.g initial={{ y: 300 }} animate={{ y: 0 }} transform="translate(50, 0)">
                       <RetortStandSVG showPin={setupPhase >= 2} />
                    </motion.g>
                  )}
                  {/* Lamina being held up */}
                  {setupPhase >= 3 && (
                    <motion.g initial={{ scale: 0 }} animate={{ scale: 0.6 }} transform="translate(180, 50)">
                       <LaminaSVG holes={HOLES} />
                    </motion.g>
                  )}
               </svg>

               {/* Guiding Arrows */}
               {setupPhase === 0 && (
                 <div className="absolute flex flex-col items-center gap-2">
                    <div className="p-3 bg-primary text-white text-xs font-bold rounded-2xl shadow-lg">Start with the Retort Stand</div>
                    <div className="w-4 h-4 bg-primary rotate-45" />
                 </div>
               )}
            </div>

            <div className="space-y-6">
               <h2 className="text-3xl font-black font-heading text-slate-900">Lab Assembly</h2>
               <div className="space-y-3">
                  {[
                    "Place the Retort Stand on a level surface.",
                    "Insert the pivot pin into the clamp boss.",
                    "Drill three small holes near the edges of the lamina.",
                  ].map((item, i) => (
                    <div key={i} className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all ${
                      setupPhase > i ? "border-green-400 bg-green-50" : setupPhase === i ? "border-primary/40 bg-white shadow-xl" : "border-slate-100 opacity-40"
                    }`}>
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-black ${
                        setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-slate-100"
                      }`}>
                         {setupPhase > i ? "✓" : i + 1}
                      </div>
                      <p className="text-sm font-bold text-slate-800">{item}</p>
                    </div>
                  ))}
               </div>
               <Button onClick={() => setSetupPhase(p => p + 1)} disabled={setupPhase >= 3} className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-xl shadow-primary/20">
                  {setupPhase < 3 ? "Next Step" : "Assembly Complete"}
               </Button>
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="text-center max-w-xl mx-auto">
               <h2 className="text-2xl font-extrabold font-heading text-slate-900">Trace Vertical Lines</h2>
               <p className="text-sm text-slate-500 font-medium">Hang the lamina from each hole. When it settles, the CoG will lie directly below the pivot.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
               {/* Controls */}
               <div className="flex flex-col gap-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Pivot Hole</span>
                  {HOLES.map((h, i) => (
                    <button key={i} onClick={() => { setSelectedHoleIdx(i); }} 
                      className={`p-4 rounded-3xl border-2 transition-all text-left flex items-center gap-3 ${
                        selectedHoleIdx === i ? "border-primary bg-primary/5 ring-2 ring-primary/10" : "border-slate-100"
                      }`}>
                       <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black italic">{h.label[6]}</div>
                       <span className="text-sm font-bold">{h.label}</span>
                    </button>
                  ))}

                  <div className="mt-4 p-4 rounded-3xl bg-slate-50 border border-slate-200">
                     <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Instructions</p>
                     <ul className="text-[10px] space-y-2 font-medium text-slate-600">
                        <li>1. Choose a point (A, B, or C).</li>
                        <li>2. Wait for the lamina to stop swinging.</li>
                        <li>3. Click "Trace Line" to mark the vertical.</li>
                     </ul>
                  </div>
               </div>

               {/* Visual Scene */}
               <div className="lg:col-span-3 flex flex-col gap-6">
                  <div className="relative w-full h-[400px] bg-slate-900 rounded-[50px] shadow-2xl flex items-center justify-center overflow-hidden">
                     <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
                     
                     <svg viewBox="0 0 500 400" className="w-full h-full overflow-visible">
                        {/* Stand Rod behind */}
                        <rect x="245" y="0" width="10" height="380" fill="#475569" />
                        <rect x="210" y="380" width="80" height="10" fill="#334155" />

                        {/* Pivot Pin */}
                        <circle cx="250" cy="100" r="4" fill="#f1f5f9" />

                        {/* Swinging Lamina */}
                        <motion.g 
                           animate={{ 
                             rotate: swingAngle,
                             x: 250 - (selectedHoleIdx !== null ? HOLES[selectedHoleIdx].x : 100),
                             y: 100 - (selectedHoleIdx !== null ? HOLES[selectedHoleIdx].y : 150)
                           }}
                           transition={{ type: "spring", stiffness: 30, damping: 10 }}
                           style={{ originX: selectedHoleIdx !== null ? HOLES[selectedHoleIdx].x + "px" : "100px", originY: selectedHoleIdx !== null ? HOLES[selectedHoleIdx].y + "px" : "150px" }}
                        >
                           <LaminaSVG holes={HOLES} lines={drawnLines} selectedHole={selectedHoleIdx} />
                        </motion.g>

                        {/* Plumb Line hangs from pin */}
                        <g transform="translate(250, 100)">
                           <PlumbLineSVG angle={isSwinging ? swingAngle * 0.2 : 0} />
                        </g>

                        {/* Pull Marker Guide */}
                        {selectedHoleIdx !== null && !isSwinging && (
                          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transform={`translate(250, 150)`}>
                             <circle r="40" fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                             <text x="50" y="5" fontSize="10" fontWeight="bold" fill="#ef4444" className="uppercase">Vertical Path</text>
                          </motion.g>
                        )}
                     </svg>
                  </div>

                  <div className="flex items-center gap-4">
                     <Button onClick={addLine} disabled={selectedHoleIdx === null || isSwinging} className="flex-1 h-16 rounded-[30px] text-xl font-black bg-slate-900 text-white shadow-xl group">
                        <Ruler className="w-6 h-6 group-hover:rotate-45 transition-transform" /> TRACE PLUMB LINE
                     </Button>
                     <div className="w-32 h-16 rounded-[30px] bg-primary flex flex-col items-center justify-center text-white">
                        <span className="text-[10px] font-black uppercase">Marks</span>
                        <span className="text-2xl font-black">{drawnLines.length} / 3</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* ══ STEP 4: RESULT ═════════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
             <div className="text-center">
                <h2 className="text-3xl font-black font-heading text-slate-900">The Intersection</h2>
                <p className="text-slate-500 font-medium">The point where all vertical lines meet is the Center of Gravity.</p>
             </div>
             
             <div className="rounded-[50px] bg-slate-50 p-12 border-2 border-slate-100 flex items-center justify-center shadow-inner min-h-[400px]">
                <div className="scale-125">
                   <LaminaSVG holes={HOLES} lines={drawnLines} cogPoint={COG_POINT} />
                </div>
             </div>

             <div className="p-6 rounded-3xl bg-primary text-white shadow-xl shadow-primary/20 flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                   <Target className="w-10 h-10" />
                </div>
                <div>
                   <p className="text-xs font-black uppercase tracking-widest opacity-80">Final Observation</p>
                   <p className="text-base font-bold leading-tight">
                     Notice how all three vertical lines from different pivot points intersect at the exact same location. 
                     This proves the uniqueness of the Center of Gravity.
                   </p>
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 5: VERIFICATION ═══════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-8 w-full text-center">
             <h2 className="text-3xl font-black font-heading text-slate-900">Verification Test</h2>
             <p className="text-slate-500 font-bold max-w-lg mx-auto">If our finding is correct, the lamina should balance perfectly on a single point at its CoG.</p>
             
             <div className="rounded-[50px] bg-slate-900 p-10 h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
                
                <motion.div
                  animate={isBalancing ? { rotateX: [0, 5, -5, 0], y: [0, -10, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 3 }}
                  style={{ transformStyle: "preserve-3d", perspective: 1000 }}
                >
                   <div className="scale-110 relative">
                      <LaminaSVG holes={HOLES} lines={drawnLines} cogPoint={COG_POINT} />
                      {/* Pivot Finger/Point */}
                      <div className="absolute top-[155px] left-[100px] -translate-x-1/2 -translate-y-1/2 z-20">
                         <div className="w-4 h-4 rounded-full bg-slate-300 border-2 border-white shadow-xl" />
                         <div className="w-1 h-40 bg-slate-400 mx-auto" />
                      </div>
                   </div>
                </motion.div>

                {!isBalancing && (
                   <Button onClick={() => setIsBalancing(true)} className="absolute bottom-10 px-12 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black shadow-xl animate-bounce">
                      BALANCE ON POINT
                   </Button>
                )}
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full text-center">
             <div className="w-24 h-24 rounded-[35px] bg-slate-900 flex items-center justify-center mx-auto text-primary shadow-2xl">
                <Target className="w-12 h-12" />
             </div>
             <h2 className="text-4xl font-black font-heading text-slate-900">Experiment Conclusion</h2>
             
             <div className="space-y-4 text-left">
                {[
                   { title: "Verticality", desc: "An object suspended freely always comes to rest with its CoG directly below the point of suspension." },
                   { title: "Intersection", desc: "By using multiple suspension points, we can find the unique point of intersection, which is the CoG." },
                   { title: "Stability", desc: "The lower the CoG and the wider the base, the more stable an object becomes." }
                ].map((item, i) => (
                  <div key={i} className="p-6 rounded-[30px] border-2 border-slate-100 bg-white flex gap-6 items-center">
                     <span className="text-3xl font-black text-primary/20">0{i+1}</span>
                     <div>
                        <h4 className="font-black text-slate-900 uppercase text-xs tracking-widest">{item.title}</h4>
                        <p className="text-xs text-slate-600 font-medium">{item.desc}</p>
                     </div>
                  </div>
                ))}
             </div>

             <Button onClick={reset} variant="outline" className="w-fit mx-auto h-16 px-10 rounded-[30px] border-2 border-slate-900 font-black text-lg hover:bg-slate-900 hover:text-white transition-all">
                Restart Laboratory
             </Button>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
