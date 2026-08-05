import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Layers, MousePointer2
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Detailed Surface Component
 */
function SurfaceTexture({ type = "wood" }) {
  const surfaces = {
    wood: (
      <g>
        <rect width="100%" height="100%" fill="#78350f" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} y={i * 8} width="100%" height="4" fill="#92400e" opacity="0.4" />
        ))}
        {Array.from({ length: 20 }).map((_, i) => (
          <ellipse key={i} cx={Math.random() * 100 + "%"} cy={Math.random() * 100 + "%"} rx="10" ry="1" fill="#451a03" opacity="0.2" />
        ))}
      </g>
    ),
    glass: (
      <g>
        <rect width="100%" height="100%" fill="#f0f9ff" />
        <rect width="100%" height="100%" fill="url(#glassGrad)" />
        <defs>
          <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" opacity="0.8" />
            <stop offset="50%" stopColor="#bae6fd" opacity="0.2" />
            <stop offset="100%" stopColor="#fff" opacity="0.8" />
          </linearGradient>
        </defs>
        <path d="M0 10 L400 30" stroke="#fff" strokeWidth="1" opacity="0.5" />
        <path d="M0 25 L400 45" stroke="#fff" strokeWidth="0.5" opacity="0.3" />
      </g>
    ),
    sandpaper: (
      <g>
        <rect width="100%" height="100%" fill="#451a03" />
        {Array.from({ length: 200 }).map((_, i) => (
          <circle key={i} cx={Math.random() * 100 + "%"} cy={Math.random() * 100 + "%"} r={Math.random() * 1.5} fill="#fbbf24" opacity={Math.random()} />
        ))}
      </g>
    ),
    carpet: (
      <g>
        <rect width="100%" height="100%" fill="#1e293b" />
        {Array.from({ length: 40 }).map((_, i) => (
          <path key={i} d={`M${i * 10} 60 Q${i * 10 + 5} 0 ${i * 10 + 10} 60`} fill="none" stroke="#475569" strokeWidth="3" />
        ))}
        {Array.from({ length: 40 }).map((_, i) => (
          <path key={i} d={`M${i * 10 + 5} 60 Q${i * 10 + 10} 15 ${i * 10 + 15} 60`} fill="none" stroke="#334155" strokeWidth="2" opacity="0.6" />
        ))}
      </g>
    ),
  };
  return <div className="w-full h-16 border-b-4 border-slate-900 overflow-hidden shadow-2xl">{surfaces[type]}</div>;
}

/**
 * Spring Balance SVG - Refactored for better attachment
 */
function SpringBalanceSVG({ force = 0, maxForce = 10 }) {
  const extension = (force / maxForce) * 50;
  return (
    <svg viewBox="0 0 50 180" className="overflow-visible">
      {/* Outer Housing */}
      <rect x="5" y="0" width="40" height="110" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="2" />
      <rect x="12" y="10" width="26" height="90" rx="1" fill="#f8fafc" />
      
      {/* Markings */}
      {[0, 2, 4, 6, 8, 10].map(n => (
        <text key={n} x="30" y={15 + n * 8} fontSize="6" fontWeight="bold" fill="#64748b">{n}N</text>
      ))}

      {/* Internal Spring */}
      <motion.path 
        d={`M25 10 L20 15 L30 20 L20 25 L30 30 L20 35 L30 40 L25 45 L25 ${45 + extension}`} 
        fill="none" stroke="#64748b" strokeWidth="2"
      />
      
      {/* Pointer */}
      <motion.rect x="12" y={15 + extension * 0.8} width="26" height="2" fill="#ef4444" />

      {/* Pulling Hook Shaft */}
      <motion.g animate={{ y: extension }}>
         <line x1="25" y1="45" x2="25" y2="120" stroke="#94a3b8" strokeWidth="3" />
         {/* The Hook */}
         <path d="M25 120 Q35 130 15 130" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}

/**
 * Main Setup Scene
 */
function FrictionSetup({ surface = "wood", blockPos = 0, force = 0, isDragging = false }) {
  const blockX = 60 + blockPos * 250;
  
  return (
    <div className="relative w-full h-[300px] bg-slate-50 rounded-3xl border-2 border-slate-200 overflow-hidden shadow-inner flex flex-col justify-end">
      
      {/* The Surface Mat */}
      <div className="w-full px-4 mb-10">
        <SurfaceTexture type={surface} />
      </div>

      {/* The Physical Setup Layer */}
      <div className="absolute inset-0 pointer-events-none">
        <svg viewBox="0 0 500 300" className="w-full h-full overflow-visible">
          
          {/* Wooden Block */}
          <motion.g animate={{ x: blockX }} transition={{ duration: 0.1 }}>
             <rect x="0" y="190" width="100" height="50" rx="4" fill="#92400e" stroke="#451a03" strokeWidth="2" />
             <rect x="0" y="190" width="100" height="10" fill="#b45309" opacity="0.5" /> {/* Highlight */}
             
             {/* Metal Hook on block */}
             <path d="M100 215 Q110 215 110 205" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
             
             <text x="50" y="225" textAnchor="middle" fontSize="12" fontWeight="black" fill="#fff" opacity="0.3">UNILIA LABS</text>
          </motion.g>

          {/* Connection Line (String) */}
          <motion.line 
            animate={{ x1: blockX + 110, x2: blockX + 130 + (force * 10) }}
            y1="205" y2="205" 
            stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 2"
          />

          {/* Spring Balance */}
          <motion.g 
            animate={{ x: blockX + 130 + (force * 10) }} 
            transition={{ duration: 0.1 }}
            transform="translate(0, 180) rotate(-90) scale(0.8)"
          >
            <SpringBalanceSVG force={force} />
          </motion.g>

          {/* Indicator Label for Surface */}
          <text x="250" y="285" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#475569" className="uppercase tracking-widest opacity-40">
            TESTING SURFACE: {surface}
          </text>

          {/* Guidance Arrow */}
          {isDragging && (
            <motion.g animate={{ x: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
               <path d="M 400 205 L 440 205" stroke="#ef4444" strokeWidth="3" />
               <path d="M 435 200 L 445 205 L 435 210" fill="#ef4444" />
               <text x="420" y="195" textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">PULLING...</text>
            </motion.g>
          )}
        </svg>
      </div>
    </div>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro"       },
  { id: 1, label: "Materials"   },
  { id: 2, label: "Setup"       },
  { id: 3, label: "Experiment"  },
  { id: 4, label: "Data"        },
  { id: 5, label: "Comparison"  },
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

const SURFACES = [
  { id: "wood",      name: "Smooth Wood",  friction: 2.2, color: "bg-amber-600" },
  { id: "glass",     name: "Polished Glass", friction: 0.7, color: "bg-sky-200" },
  { id: "sandpaper", name: "Sandpaper",     friction: 6.8, color: "bg-orange-800" },
  { id: "carpet",    name: "Coarse Carpet", friction: 4.5, color: "bg-slate-600" },
];

/* --- Materials --------------------------------------------- */
const MATERIALS = [
  {
    id: "block",
    name: "Wooden Block",
    material: "Solid wood, 500g mass",
    reason: "Provides a consistent downward force (weight) on the surface, ensuring that any change in friction is due to the surface texture itself.",
    tag: "Fixed Variable",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <div className="w-40 h-20 bg-amber-800 rounded-lg border-b-8 border-amber-950 flex items-center justify-center text-white font-black opacity-40">500g</div>,
  },
  {
    id: "spring",
    name: "Spring Balance",
    material: "Precision extension spring",
    reason: "Measures the force required to overcome static friction. The spring stretches as you pull, giving a real-time reading in Newtons.",
    tag: "Instrument",
    tagColor: "text-blue-700 bg-blue-500/10 border-blue-500/20",
    Component: () => <div className="scale-75"><SpringBalanceSVG force={3} /></div>,
  },
  {
    id: "surfaces",
    name: "Surface Mats",
    material: "Assorted materials",
    reason: "Different materials have different coefficients of friction ($\mu$). We compare them to see how texture affects motion.",
    tag: "Variable",
    tagColor: "text-green-700 bg-green-500/10 border-green-500/20",
    Component: () => <div className="w-40 h-10 border-2 border-slate-300 rounded overflow-hidden"><SurfaceTexture type="sandpaper" /></div>,
  },
];

/* --- Main component ------------------------------------------ */
export default function FrictionExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [currentSurface, setCurrentSurface] = useState(SURFACES[0]);
  const [isPulling, setIsPulling]     = useState(false);
  const [pullForce, setPullForce]     = useState(0);
  const [blockPos, setBlockPos]       = useState(0);
  const [trials, setTrials]           = useState([]); 
  const [trialSuccess, setTrialSuccess] = useState(false);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setCurrentSurface(SURFACES[0]);
    setIsPulling(false);
    setPullForce(0);
    setBlockPos(0);
    setTrials([]);
    setTrialSuccess(false);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Pulling Logic
  useEffect(() => {
    let frame;
    if (isPulling) {
      const animate = () => {
        setPullForce(prev => {
          const nextForce = prev + 0.04; // Slower, more deliberate pull
          if (nextForce >= currentSurface.friction) {
            setBlockPos(p => {
               const nextP = p + 0.008;
               if (nextP >= 0.7) {
                 setIsPulling(false);
                 setTrialSuccess(true);
                 if (!trials.find(t => t.id === currentSurface.id)) {
                   setTrials(prev => [...prev, { ...currentSurface, measuredForce: currentSurface.friction }]);
                 }
                 return 0.7;
               }
               return nextP;
            });
            return currentSurface.friction + (Math.random() * 0.05);
          }
          return nextForce;
        });
        frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isPulling, currentSurface, trials]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return trials.length >= 3;
    return true;
  })();

  return (
    <ExperimentShell
      title="Friction on Surfaces"
      subject="Physics · Force"
      icon={Layers}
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
              <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary shadow-inner">
                <Layers className="w-10 h-10" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3 text-slate-900">Surface Friction</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Friction depends on how rough or smooth two surfaces are. In this experiment, you will pull a block 
                over various materials to discover which ones create the most resistance.
              </p>
            </motion.div>
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
              a study of limiting static friction
            </div>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-5 w-full">
            <div className="text-center">
              <span className="text-xs font-black text-primary uppercase tracking-[0.3em]">Phase 01</span>
              <h2 className="text-2xl font-extrabold font-heading text-slate-800 mt-1">Experimental Kit</h2>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {MATERIALS.map((m, i) => (
                <button key={m.id} onClick={() => setMaterialIdx(i)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    materialIdx === i ? "bg-slate-900 text-white border-slate-900 shadow-xl" : "bg-white text-slate-500 border-slate-200"
                  }`}>
                  {m.name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={materialIdx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-center max-w-4xl mx-auto mt-4">
                <div className="rounded-[40px] bg-slate-100 border-2 border-white shadow-xl p-12 flex items-center justify-center min-h-[300px]">
                   {React.createElement(MATERIALS[materialIdx].Component)}
                </div>
                <div className="space-y-6">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black border w-fit ${MATERIALS[materialIdx].tagColor}`}>
                    {MATERIALS[materialIdx].tag}
                  </div>
                  <h3 className="text-3xl font-black font-heading text-slate-900">{MATERIALS[materialIdx].name}</h3>
                  <p className="text-base text-slate-600 leading-relaxed italic border-l-4 border-primary/20 pl-4">"{MATERIALS[materialIdx].reason}"</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center w-full">
            <div className="flex flex-col gap-4">
               {/* Visual Stage */}
               <div className="relative w-full h-[320px] bg-slate-900 rounded-[40px] shadow-2xl flex flex-col justify-end p-8 overflow-hidden">
                  <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
                  
                  <AnimatePresence>
                    {setupPhase >= 1 && (
                      <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full">
                         <SurfaceTexture type="wood" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    <svg viewBox="0 0 400 300" className="w-full h-full">
                       {setupPhase >= 2 && (
                         <motion.g initial={{ y: -100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transform="translate(50, 190)">
                            <rect width="100" height="50" rx="4" fill="#92400e" stroke="#451a03" strokeWidth="2" />
                            <path d="M100 25 Q110 25 110 15" fill="none" stroke="#94a3b8" strokeWidth="3" />
                         </motion.g>
                       )}
                       {setupPhase >= 3 && (
                         <motion.g initial={{ x: 300, opacity: 0 }} animate={{ x: 160, opacity: 1 }} transform="translate(160, 205) rotate(-90) scale(0.6)">
                            <SpringBalanceSVG force={0} />
                         </motion.g>
                       )}
                    </svg>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-3xl font-black font-heading text-slate-900 tracking-tight">System Build</h2>
              <div className="space-y-3">
                {[
                  { label: "Select Wood as the first testing surface mat.", detail: "Smooth grain provides moderate friction." },
                  { label: "Place the weighted block onto the surface.", detail: "Standard 500g load applied." },
                  { label: "Connect the Newtonmeter to the block's hook.", detail: "Ready to measure pulling force." },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all ${
                    setupPhase > i ? "border-green-400 bg-green-50 shadow-inner" : setupPhase === i ? "border-primary/40 bg-white shadow-xl scale-[1.02]" : "border-slate-100 opacity-40"
                  }`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black ${
                       setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-slate-100 text-slate-300"
                    }`}>
                       {setupPhase > i ? "✓" : i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button onClick={() => setSetupPhase(p => p + 1)} disabled={setupPhase >= 3} className="w-full h-14 rounded-2xl text-lg font-black bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 transition-all active:scale-95">
                {setupPhase < 3 ? "Complete Next Step" : "Assembly Finished"}
              </Button>
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
               <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Choose Material</h3>
                  {SURFACES.map(s => (
                    <button key={s.id} onClick={() => { setCurrentSurface(s); setBlockPos(0); setPullForce(0); setTrialSuccess(false); }}
                      disabled={isPulling}
                      className={`p-5 rounded-3xl border-2 text-left transition-all relative overflow-hidden group ${
                        currentSurface.id === s.id ? "border-primary bg-primary/5 shadow-lg scale-[1.05]" : "border-slate-100 hover:border-primary/20"
                      }`}>
                       <div className="flex items-center gap-4 relative z-10">
                          <div className={`w-10 h-10 rounded-xl ${s.color} border border-black/10 shadow-inner`} />
                          <span className="text-sm font-black text-slate-800">{s.name}</span>
                       </div>
                       {trials.find(t => t.id === s.id) && <CheckCircle2 className="absolute top-2 right-2 w-4 h-4 text-green-500" />}
                    </button>
                  ))}
               </div>

               <div className="lg:col-span-3 space-y-6">
                  <FrictionSetup surface={currentSurface.id} blockPos={blockPos} force={pullForce} isDragging={isPulling} />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-8 rounded-[40px] bg-slate-900 text-white flex flex-col justify-center items-center shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_#fff_0%,_transparent_50%)]" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Tension Force</span>
                        <div className="flex items-baseline gap-2">
                           <span className="text-6xl font-black font-heading tabular-nums text-primary">{pullForce.toFixed(2)}</span>
                           <span className="text-xl font-bold text-slate-500 uppercase">Newtons</span>
                        </div>
                     </div>
                     <div className="flex flex-col gap-4">
                        <Button onClick={() => setIsPulling(true)} disabled={isPulling || trialSuccess} className="flex-1 rounded-[40px] text-3xl font-black bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 group active:scale-95 transition-all">
                           <Play className="w-10 h-10 group-hover:scale-125 transition-transform" />
                           {isPulling ? "PULLING..." : trialSuccess ? "SUCCESS" : "START PULL"}
                        </Button>
                        <div className="p-4 rounded-[30px] bg-primary/5 border border-primary/20 flex items-center gap-4">
                           <div className="w-10 h-10 rounded-2xl bg-white border border-primary/10 flex items-center justify-center shrink-0">
                              <MousePointer2 className="w-5 h-5 text-primary" />
                           </div>
                           <p className="text-[11px] font-bold text-primary italic uppercase">Hold pull to overcome static friction</p>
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
                <h2 className="text-3xl font-black font-heading text-slate-900 uppercase">Results Log</h2>
                <div className="w-20 h-1.5 bg-primary mx-auto mt-2 rounded-full" />
             </div>
             <div className="rounded-[40px] border-4 border-slate-900 overflow-hidden bg-white shadow-2xl">
                <table className="w-full">
                   <thead className="bg-slate-900 text-white">
                      <tr>
                         <th className="px-8 py-6 text-left text-xs font-black uppercase tracking-widest">Surface</th>
                         <th className="px-8 py-6 text-center text-xs font-black uppercase tracking-widest">Pulling Force (N)</th>
                         <th className="px-8 py-6 text-right text-xs font-black uppercase tracking-widest">Efficiency</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {trials.map((t, i) => (
                        <tr key={i} className="hover:bg-primary/5 transition-colors">
                           <td className="px-8 py-6 font-black text-slate-800 flex items-center gap-4">
                              <div className={`w-6 h-6 rounded-lg ${t.color} shadow-inner`} />
                              {t.name}
                           </td>
                           <td className="px-8 py-6 text-center font-black text-3xl text-primary tabular-nums">
                              {t.measuredForce.toFixed(1)}
                           </td>
                           <td className="px-8 py-6 text-right font-bold text-xs">
                              {t.measuredForce > 5 ? "🔴 HIGH GRIP" : t.measuredForce > 2 ? "🟡 MEDIUM" : "🟢 SLIPPERY"}
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* ══ STEP 5: COMPARISON ═════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-10 w-full max-w-4xl mx-auto">
             <div className="text-center">
                <h2 className="text-4xl font-black font-heading text-slate-900">Surface Profile</h2>
                <p className="text-slate-500 font-bold">Comparison of resistance across different textures</p>
             </div>
             <div className="bg-slate-950 rounded-[50px] p-16 h-[460px] flex items-end justify-around gap-10 relative shadow-2xl border-b-8 border-slate-900">
                {trials.map((t, i) => {
                  const h = (t.measuredForce / 8) * 300;
                  return (
                    <div key={i} className="flex flex-col items-center gap-6 flex-1 group">
                       <div className="text-primary text-sm font-black opacity-0 group-hover:opacity-100 transition-opacity mb-2">
                          {t.measuredForce.toFixed(1)}N
                       </div>
                       <motion.div initial={{ height: 0 }} animate={{ height: h }} transition={{ duration: 1, ease: "circOut", delay: i * 0.1 }}
                         className={`w-full max-w-[80px] rounded-t-3xl ${t.color} shadow-lg relative`}>
                          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                       </motion.div>
                       <span className="text-[11px] font-black text-slate-400 uppercase text-center h-10 flex items-center leading-tight">{t.name}</span>
                    </div>
                  );
                })}
                <div className="absolute left-10 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-black text-slate-800 uppercase tracking-[1em] pointer-events-none">
                   FRICTIONAL FORCE
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full text-center">
             <div className="relative inline-block mx-auto">
                <div className="w-24 h-24 rounded-[30px] bg-primary flex items-center justify-center shadow-2xl rotate-3">
                   <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-white font-black text-xl border-4 border-white">
                   !
                </div>
             </div>
             <div className="space-y-4">
                <h2 className="text-5xl font-black font-heading text-slate-900">Lab Conclusion</h2>
                <p className="text-xl text-slate-500 font-medium">Texture is the primary driver of frictional resistance.</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {[
                  { title: "Roughness", desc: "Materials like sandpaper have a high density of microscopic peaks that interlock.", color: "bg-orange-50 border-orange-100" },
                  { title: "Flatness", desc: "Glass is polished to a molecular level, reducing surface interactions.", color: "bg-blue-50 border-blue-100" },
                  { title: "Validation", desc: "Our data proves that rougher materials require significantly more force.", color: "bg-green-50 border-green-100" }
                ].map((item, i) => (
                  <div key={i} className={`p-6 rounded-[35px] border-2 ${item.color}`}>
                     <h4 className="font-black text-slate-900 mb-2 uppercase text-xs tracking-widest">{item.title}</h4>
                     <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.desc}</p>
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
