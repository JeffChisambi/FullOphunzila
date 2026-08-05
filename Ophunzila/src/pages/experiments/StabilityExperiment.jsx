import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight, AlertTriangle, Timer, Ruler, Move,
  ArrowRight, BarChart3, RotateCcw, Clock, Flag, Info, Target, MousePointer2, TrendingUp, Sliders
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Stability Object SVG
 */
function StabilityObjectSVG({ type = "wide", tilt = 0, isToppled = false }) {
  const configs = {
    wide:   { w: 60, h: 40, color: "#22c55e", label: "WIDE BASE" },
    medium: { w: 40, h: 60, color: "#3b82f6", label: "STANDARD" },
    narrow: { w: 20, h: 80, color: "#ef4444", label: "NARROW BASE" },
  };
  const { w, h, color, label } = configs[type];
  
  // CoG is at geometric center
  const cogX = w / 2;
  const cogY = h / 2;

  // Calculate if CoG falls outside base
  const rad = (tilt * Math.PI) / 180;
  // Position of CoG relative to bottom-left pivot point
  // In a tilted frame, the vertical line from CoG is X_base = cogX * cos(θ) + cogY * sin(θ)
  // We topple if cogY * tan(θ) > cogX
  const thresholdAngle = Math.atan2(cogX, cogY) * (180 / Math.PI);
  const toppling = tilt > thresholdAngle || isToppled;

  return (
    <motion.g 
      animate={toppling ? { rotate: 90, x: 10, y: 5 } : { rotate: 0, x: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 10 }}
      style={{ originX: "0px", originY: h + "px" }}
    >
      {/* Shadow */}
      {!toppling && <rect x="2" y={h + 2} width={w} height="4" fill="#000" opacity="0.1" rx="2" />}
      
      {/* Body */}
      <rect width={w} height={h} rx="2" fill={color} stroke="#0f172a" strokeWidth="2" />
      <rect width={w} height={h/4} fill="#fff" opacity="0.2" />
      
      {/* CoG Indicator */}
      <circle cx={cogX} cy={cogY} r="4" fill="#fff" stroke="#000" strokeWidth="1" />
      <line x1={cogX} y1={cogY} x2={cogX} y2={h + 100} stroke="#fff" strokeWidth="1.5" strokeDasharray="4 2" opacity="0.6" />
      
      <text x={w/2} y={h/2 + 3} textAnchor="middle" fontSize="6" fontWeight="bold" fill="#000">CoG</text>
      
      {toppling && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
           <text x={w/2} y="-10" textAnchor="middle" fontSize="8" fontWeight="black" fill="#ef4444">TOPPLED!</text>
        </motion.g>
      )}
    </motion.g>
  );
}

/**
 * Tilting Platform SVG
 */
function TiltingPlatformSVG({ angle = 0, objects = [] }) {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full overflow-visible">
      {/* Bench */}
      <line x1="0" y1="250" x2="400" y2="250" stroke="#1e293b" strokeWidth="4" />
      
      {/* Pivot */}
      <circle cx="50" cy="250" r="8" fill="#475569" stroke="#1e293b" strokeWidth="2" />

      {/* Tilted Board */}
      <motion.g animate={{ rotate: -angle }} style={{ originX: "50px", originY: "250px" }}>
         <rect x="50" y="240" width="300" height="10" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
         
         {/* Objects on board */}
         {objects.map((obj, i) => (
           <g key={i} transform={`translate(${100 + i * 80}, ${240 - (obj.h || 60)})`}>
              <StabilityObjectSVG type={obj.id} tilt={angle} />
           </g>
         ))}

         {/* Angle Arc */}
         <path d="M 350 240 A 300 300 0 0 0 340 180" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 4" opacity="0.4" />
      </motion.g>

      {/* Angle Readout */}
      <g transform="translate(320, 50)">
         <circle r="30" fill="#1e293b" />
         <text textAnchor="middle" y="5" fontSize="14" fontWeight="black" fill="#6366f1">{angle.toFixed(1)}°</text>
         <text textAnchor="middle" y="20" fontSize="6" fill="#fff" opacity="0.5">TILT ANGLE</text>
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
  { id: 5, label: "Analysis"    },
  { id: 6, label: "Conclusion"  },
];

const THEME = {
  iconBg:    "bg-indigo-500/10",
  iconColor: "text-indigo-600",
  done:      "bg-indigo-500",
  current:   "bg-indigo-500",
  label:     "text-indigo-600",
  dot:       "hsl(239,84%,67%)",
  button:    "bg-indigo-600 hover:bg-indigo-700 text-white border-0",
};

const OBJECT_TYPES = [
  { id: "wide",   name: "Wide Block",   w: 60, h: 40, color: "bg-green-500", threshold: 56.3 },
  { id: "medium", name: "Standard",     w: 40, h: 60, color: "bg-blue-500",  threshold: 33.7 },
  { id: "narrow", name: "Narrow Column", w: 20, h: 80, color: "bg-red-500",   threshold: 14.0 },
];

/* --- Materials --------------------------------------------- */
const MATERIALS = [
  {
    id: "platform",
    name: "Tilting Platform",
    material: "Pivot-mounted aluminum board",
    reason: "Allows us to change the inclination angle precisely. As the angle increases, the vertical line from the CoG shifts toward the edge of the base.",
    tag: "The Variable",
    tagColor: "text-indigo-700 bg-indigo-500/10 border-indigo-500/20",
    Component: () => <div className="scale-50"><TiltingPlatformSVG angle={20} /></div>,
  },
  {
    id: "blocks",
    name: "Stability Set",
    material: "Solid plastic blocks (Uniform density)",
    reason: "Three objects with different base-to-height ratios. This allows us to isolate how 'base width' and 'CoG height' determine the toppling point.",
    tag: "Subjects",
    tagColor: "text-amber-700 bg-amber-500/10 border-amber-500/20",
    Component: () => (
      <div className="flex gap-4 items-end">
         <div className="w-12 h-8 bg-green-500 rounded" />
         <div className="w-8 h-12 bg-blue-500 rounded" />
         <div className="w-4 h-16 bg-red-500 rounded" />
      </div>
    ),
  },
];

/* --- Main component ------------------------------------------ */
export default function StabilityExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [tiltAngle, setTiltAngle]     = useState(0);
  const [isTilting, setIsTilting]     = useState(false);
  const [trials, setTrials]           = useState([]); // { type, angle }
  const [toppledIds, setToppledIds]   = useState(new Set());

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setTiltAngle(0);
    setIsTilting(false);
    setTrials([]);
    setToppledIds(new Set());
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Tilting Logic
  useEffect(() => {
    let frame;
    if (isTilting) {
      const animate = () => {
        setTiltAngle(prev => {
          const nextAngle = prev + 0.15;
          
          // Check for newly toppled objects
          OBJECT_TYPES.forEach(obj => {
            if (!toppledIds.has(obj.id) && nextAngle >= obj.threshold) {
              setToppledIds(prevSet => new Set([...prevSet, obj.id]));
              setTrials(prevTrials => [...prevTrials, { ...obj, angle: nextAngle }]);
            }
          });

          if (nextAngle >= 65) {
            setIsTilting(false);
            return 65;
          }
          return nextAngle;
        });
        frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isTilting, toppledIds]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return trials.length >= 3;
    return true;
  })();

  return (
    <ExperimentShell
      title="Stability Experiment"
      subject="Physics · Statics"
      icon={TrendingUp}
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
              <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4 text-indigo-600">
                <TrendingUp className="w-10 h-10" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">Stability & Equilibrium</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Why do some objects topple easily while others stay upright? Stability depends on two factors: 
                the <strong className="text-foreground">width of the base</strong> and the 
                <strong className="text-foreground"> height of the Centre of Gravity</strong>.
              </p>
            </motion.div>
            <div className="grid grid-cols-2 gap-4 w-full">
               <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-700 mb-1">Stable State</p>
                  <p className="text-xs font-semibold">An object is stable if a vertical line from its CoG falls within its base.</p>
               </div>
               <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-red-700 mb-1">Toppling Point</p>
                  <p className="text-xs font-semibold">Toppling occurs when the CoG line passes outside the edge of the base.</p>
               </div>
            </div>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-8 w-full text-center">
            <h2 className="text-2xl font-extrabold font-heading">Equipment Inventory</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
               {MATERIALS.map((m, i) => (
                 <div key={m.id} className="p-8 rounded-[40px] bg-white border-2 border-slate-100 flex flex-col items-center gap-6 shadow-sm">
                    <div className="h-32 flex items-center justify-center">
                       {React.createElement(m.Component)}
                    </div>
                    <div>
                       <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${m.tagColor} mb-2 inline-block`}>{m.tag}</span>
                       <h3 className="text-xl font-black text-slate-900">{m.name}</h3>
                       <p className="text-xs text-slate-500 mt-2 leading-relaxed">{m.reason}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center w-full">
            <div className="rounded-[40px] bg-slate-900 p-10 h-[400px] relative flex flex-col items-center justify-center overflow-hidden shadow-2xl">
               <TiltingPlatformSVG angle={0} objects={setupPhase >= 2 ? OBJECT_TYPES.slice(0, setupPhase - 1) : []} />
               
               {setupPhase === 0 && (
                 <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity }} className="absolute flex flex-col items-center gap-2">
                    <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl text-xs font-bold uppercase">Initialize Platform</div>
                    <div className="w-4 h-4 bg-indigo-600 rotate-45" />
                 </motion.div>
               )}
            </div>

            <div className="space-y-6">
               <h2 className="text-3xl font-black font-heading text-slate-900 leading-tight">Assembly Phase</h2>
               <div className="space-y-3">
                  {[
                    "Level the tilting platform on the lab bench.",
                    "Place the wide-base block on the platform.",
                    "Place the standard block and narrow column.",
                    "Calibrate the angle indicator to 0°.",
                  ].map((item, i) => (
                    <div key={i} className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all ${
                      setupPhase > i ? "border-green-400 bg-green-50" : setupPhase === i ? "border-indigo-400 bg-white shadow-xl" : "border-slate-100 opacity-40"
                    }`}>
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-black ${
                        setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-300"
                      }`}>
                         {setupPhase > i ? "✓" : i + 1}
                      </div>
                      <p className="text-sm font-bold text-slate-800">{item}</p>
                    </div>
                  ))}
               </div>
               <Button onClick={() => setSetupPhase(p => p + 1)} disabled={setupPhase >= 4} className="w-full h-14 rounded-2xl font-black text-lg bg-indigo-600 shadow-xl shadow-indigo-500/20">
                  {setupPhase < 4 ? "Complete Setup Step" : "Ready for Experiment"}
               </Button>
            </div>
          </div>
        )}

        {/* ══ STEP 3: EXPERIMENT ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="text-center max-w-xl mx-auto">
               <h2 className="text-2xl font-extrabold font-heading text-slate-900">Slow Tilting Test</h2>
               <p className="text-sm text-slate-500 font-medium">Observe how each object topples as the angle increases. Watch the vertical CoG line.</p>
            </div>

            <div className="relative w-full h-[450px] bg-slate-900 rounded-[50px] shadow-2xl flex flex-col items-center justify-center overflow-hidden">
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#fff_0%,_transparent_70%)]" />
               
               <TiltingPlatformSVG angle={tiltAngle} objects={OBJECT_TYPES} />

               <div className="absolute bottom-10 flex items-center gap-4 p-4 rounded-[30px] bg-white/10 backdrop-blur-md border border-white/20">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-black text-indigo-300 uppercase">Live Angle</span>
                     <span className="text-3xl font-black text-white tabular-nums">{tiltAngle.toFixed(1)}°</span>
                  </div>
                  <Button onClick={() => setIsTilting(true)} disabled={isTilting || trials.length >= 3} className="h-14 px-10 rounded-2xl bg-indigo-500 text-white font-black shadow-lg">
                     {isTilting ? "TILTING..." : trials.length >= 3 ? "TEST COMPLETE" : "START TILT"}
                  </Button>
                  <Button onClick={() => { setTiltAngle(0); setToppledIds(new Set()); setTrials([]); setIsTilting(false); }} variant="outline" className="h-14 rounded-2xl text-white border-white/20 hover:bg-white/10">
                     <RotateCcw className="w-5 h-5" />
                  </Button>
               </div>
            </div>
          </div>
        )}

        {/* ══ STEP 4: DATA TABLE ═════════════════════════════════════ */}
        {step === 4 && (
          <div className="flex flex-col gap-8 w-full max-w-3xl mx-auto">
             <div className="text-center">
                <h2 className="text-2xl font-extrabold font-heading text-slate-900">Toppling Records</h2>
                <p className="text-sm text-slate-500 font-medium">Critical angles where equilibrium was lost.</p>
             </div>
             
             <div className="rounded-[40px] border-4 border-slate-900 bg-white overflow-hidden shadow-2xl">
                <table className="w-full">
                   <thead className="bg-slate-900 text-white">
                      <tr>
                         <th className="px-8 py-6 text-left text-xs font-black uppercase tracking-widest">Object Type</th>
                         <th className="px-8 py-6 text-center text-xs font-black uppercase tracking-widest">Base Width</th>
                         <th className="px-8 py-6 text-center text-xs font-black uppercase tracking-widest">Critical Angle (°)</th>
                         <th className="px-8 py-6 text-right text-xs font-black uppercase tracking-widest">Stability</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {trials.map((t, i) => (
                        <tr key={i} className="hover:bg-indigo-50 transition-colors">
                           <td className="px-8 py-6 flex items-center gap-4">
                              <div className={`w-4 h-4 rounded-full ${t.color}`} />
                              <span className="font-bold text-slate-800">{t.name}</span>
                           </td>
                           <td className="px-8 py-6 text-center text-slate-500 font-bold">{t.w} mm</td>
                           <td className="px-8 py-6 text-center font-black text-2xl text-indigo-600 tabular-nums">{t.angle.toFixed(1)}°</td>
                           <td className="px-8 py-6 text-right font-black text-[10px] uppercase">
                              {t.angle > 50 ? "🟢 HIGH" : t.angle > 25 ? "🟡 MEDIUM" : "🔴 LOW"}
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
                <h2 className="text-3xl font-black font-heading text-slate-900 uppercase">Stability Profile</h2>
                <div className="w-20 h-1.5 bg-indigo-500 mx-auto mt-2 rounded-full" />
             </div>
             
             <div className="bg-slate-950 rounded-[50px] p-16 h-[460px] flex items-end justify-around gap-10 relative shadow-2xl border-b-8 border-slate-900">
                {trials.map((t, i) => {
                  const h = (t.angle / 65) * 300;
                  return (
                    <div key={i} className="flex flex-col items-center gap-6 flex-1 group">
                       <div className="text-indigo-400 text-sm font-black mb-2">{t.angle.toFixed(1)}°</div>
                       <motion.div initial={{ height: 0 }} animate={{ height: h }} transition={{ duration: 1, ease: "circOut", delay: i * 0.1 }}
                         className={`w-full max-w-[80px] rounded-t-3xl ${t.color} shadow-lg shadow-white/5 relative`}>
                          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                       </motion.div>
                       <span className="text-[11px] font-black text-slate-400 uppercase text-center h-10 flex items-center leading-tight">{t.name}</span>
                    </div>
                  );
                })}
                <div className="absolute left-10 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-black text-slate-800 uppercase tracking-[1em] pointer-events-none">
                   TOPPLING ANGLE
                </div>
             </div>
          </div>
        )}

        {/* ══ STEP 6: CONCLUSION ═════════════════════════════════════ */}
        {step === 6 && (
          <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full text-center">
             <div className="w-24 h-24 rounded-[35px] bg-indigo-600 flex items-center justify-center mx-auto text-white shadow-2xl">
                <CheckCircle2 className="w-12 h-12" />
             </div>
             <h2 className="text-5xl font-black font-heading text-slate-900">Lab Conclusion</h2>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                {[
                   { title: "Base Width", desc: "Objects with wider bases can be tilted much further before the CoG line passes the edge.", icon: "📏" },
                   { title: "CoG Height", desc: "Lowering the CoG (like the wide block) increases the critical angle required to topple.", icon: "📍" },
                   { title: "Neutral State", desc: "Stability is highest when the CoG is low and the base is wide relative to the height.", icon: "⚖️" },
                   { title: "Verification", desc: "Our narrow column toppled at just ~14°, while the wide block resisted up to ~56°.", icon: "✅" }
                ].map((item, i) => (
                  <div key={i} className="p-6 rounded-[35px] border-2 border-slate-100 bg-white flex gap-5 items-center">
                     <span className="text-3xl">{item.icon}</span>
                     <div>
                        <h4 className="font-black text-slate-900 uppercase text-xs tracking-widest">{item.title}</h4>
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
