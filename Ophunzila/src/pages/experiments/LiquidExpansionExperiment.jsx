import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, Pause, RotateCcw, CheckCircle2, ChevronRight,
  AlertTriangle, Lightbulb, Flame, Thermometer, Droplets, Info, Waves
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

/* --- Custom SVG Components --------------------------------- */

/**
 * Flask with Tube and Liquid
 */
function FlaskExpansionSVG({ temp = 20, liquidType = "water", isHeating = false }) {
  // Expansion physics: level = baseline + (temp - baseTemp) * coeff
  const baseTemp = 20;
  const coeffs = { water: 0.8, alcohol: 1.5 }; // Alcohol expands more
  const level = 10 + (temp - baseTemp) * coeffs[liquidType];
  const liquidColor = liquidType === "water" ? "#3b82f6" : "#ef4444"; // Blue for water, Red for alcohol

  return (
    <svg viewBox="0 0 200 300" className="w-full h-full overflow-visible drop-shadow-2xl">
      {/* Water Bath (Container) */}
      <rect x="30" y="180" width="140" height="100" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
      <motion.rect 
        animate={isHeating ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0.3 }}
        transition={{ repeat: Infinity, duration: 1 }}
        x="35" y="190" width="130" height="85" rx="5" fill="#bae6fd" 
      />
      
      {/* Flask Body */}
      <path d="M 60,200 A 40,40 0 1 0 140,200 L 115,180 L 115,150 L 85,150 L 85,180 Z" fill="rgba(255,255,255,0.3)" stroke="#fff" strokeWidth="2" />
      
      {/* Liquid in Flask */}
      <path d="M 60,200 A 40,40 0 1 0 140,200 L 115,180 L 85,180 Z" fill={liquidColor} opacity="0.6" />
      
      {/* Stopper */}
      <rect x="82" y="145" width="36" height="15" rx="2" fill="#334155" />
      
      {/* Glass Tube */}
      <rect x="95" y="40" width="10" height="110" fill="rgba(255,255,255,0.4)" stroke="#fff" strokeWidth="1" />
      
      {/* Liquid Rising in Tube */}
      <motion.rect 
        animate={{ height: level, y: 150 - level }}
        x="96" width="8" fill={liquidColor} 
      />

      {/* Heat Source (Flame) */}
      {isHeating && (
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.5 }} transform="translate(100, 290)">
           <path d="M-15 0 Q0 -30 15 0 Z" fill="#f97316" />
           <path d="M-8 0 Q0 -15 8 0 Z" fill="#fbbf24" />
        </motion.g>
      )}

      {/* Temperature Readout */}
      <g transform="translate(160, 50)">
         <rect x="-20" y="-15" width="40" height="30" rx="5" fill="#1e293b" />
         <text textAnchor="middle" y="5" fontSize="12" fontWeight="black" fill="#fbbf24">{temp.toFixed(1)}°C</text>
      </g>
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro" },
  { id: 1, label: "Materials" },
  { id: 2, label: "Setup" },
  { id: 3, label: "Investigation" },
  { id: 4, label: "Data" },
  { id: 5, label: "Conclusion" },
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
    id: "flask",
    name: "Round Bottom Flask",
    material: "Borosilicate Glass",
    reason: "Withstands high temperatures without cracking. The round shape ensures even distribution of heat when submerged in a water bath.",
    tag: "Container",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <div className="w-20 h-20 rounded-full border-4 border-slate-300 relative"><div className="absolute -top-6 left-1/2 -translate-x-1/2 w-6 h-8 border-4 border-slate-300 border-b-0" /></div>,
  },
  {
    id: "tube",
    name: "Capillary Tube",
    material: "Thin Glass",
    reason: "Because the tube is very narrow, even a tiny change in the liquid's volume results in a large, visible rise in the liquid column.",
    tag: "Amplifier",
    tagColor: "text-amber-700 bg-amber-500/10 border-amber-500/20",
    Component: () => <div className="w-2 h-32 bg-slate-100 border border-slate-300 rounded-full" />,
  },
  {
    id: "waterbath",
    name: "Water Bath",
    material: "Heated Reservoir",
    reason: "Provides a steady, uniform increase in temperature. Heating the flask directly with a flame can cause local boiling and uneven expansion.",
    tag: "Heat Source",
    tagColor: "text-orange-700 bg-orange-500/10 border-orange-500/20",
    Component: () => <div className="w-24 h-16 bg-blue-100 border-4 border-slate-300 rounded-lg flex items-end p-1"><Waves className="text-blue-400 w-full" /></div>,
  },
];

const DISCOVERY_QS = [
  {
    q: "Why does the liquid level fall slightly at the very start of heating?",
    a: "This is a famous observation! When heat is applied, the glass flask expands first before the heat reaches the liquid. The volume of the flask increases, so the liquid level drops. Once the liquid heats up, its expansion rate far exceeds the glass, and it begins to rise.",
    color: "text-primary", bg: "bg-primary/8", border: "border-primary/25",
  },
  {
    q: "Do all liquids expand at the same rate?",
    a: "No. Different liquids have different 'coefficients of volumetric expansion'. For example, alcohol expands much more than water for the same temperature rise. This is why alcohol is used in many thermometers.",
    color: "text-blue-700", bg: "bg-blue-500/8", border: "border-blue-500/25",
  },
  {
    q: "How does the thickness of the tube affect the experiment?",
    a: "A thinner tube makes the experiment more sensitive. Since Volume = Area × Height, a smaller cross-sectional area (thin tube) results in a greater height change for the same volume expansion.",
    color: "text-indigo-700", bg: "bg-indigo-500/8", border: "border-indigo-500/25",
  },
];

/* --- Main page --------------------------------------------- */
export default function LiquidExpansionExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [temperature, setTemperature] = useState(20);
  const [liquidType, setLiquidType]   = useState("water");
  const [isHeating, setIsHeating]     = useState(false);
  const [trials, setTrials]           = useState([]);
  const [revealedQs, setRevealedQs]   = useState([]);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setTemperature(20);
    setLiquidType("water");
    setIsHeating(false);
    setTrials([]);
    setRevealedQs([]);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(STEPS.length, resetAll);

  // Heating logic
  useEffect(() => {
    let frame;
    if (isHeating) {
      const animate = () => {
        setTemperature(prev => {
          const nextT = prev + 0.1;
          if (nextT >= 80) {
            setIsHeating(false);
            return 80;
          }
          return nextT;
        });
        frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(frame);
  }, [isHeating]);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 3;
    if (step === 3) return temperature > 60;
    return true;
  })();

  const recordTrial = () => {
    if (!trials.find(t => t.type === liquidType)) {
      setTrials([...trials, { type: liquidType, start: 20, end: temperature, height: (temperature - 20) * (liquidType === "water" ? 0.8 : 1.5) }]);
    }
  };

  const toggleQ = (i) => setRevealedQs(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  return (
    <ExperimentShell
      title="Expansion of Liquids"
      subject="Physics · Thermodynamics"
      icon={Droplets}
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
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}>
              <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <Droplets className="w-10 h-10" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">Thermal Expansion</h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                When a liquid is heated, its molecules gain kinetic energy and move more vigorously, 
                taking up more space. In this experiment, you will use a <strong className="text-foreground">capillary tube</strong> 
                to measure how different liquids expand when their temperature rises.
              </p>
            </motion.div>
            <div className="grid grid-cols-2 gap-4 w-full">
               <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">Volumetric Expansion</p>
                  <p className="text-xs font-semibold italic">"Liquids expand much more than solids for the same temperature change."</p>
               </div>
               <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 mb-1">Observation</p>
                  <p className="text-xs font-semibold italic">"We amplify the expansion using a narrow glass tube."</p>
               </div>
            </div>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-8 w-full text-center">
            <h2 className="text-2xl font-extrabold font-heading">The Laboratory Kit</h2>
            <div className="flex flex-wrap gap-2 justify-center">
              {MATERIALS.map((m, i) => (
                <button key={m.id} onClick={() => setMaterialIdx(i)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                    materialIdx === i ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200"
                  }`}>
                  {m.name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={materialIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center max-w-4xl mx-auto">
                <div className="p-10 rounded-[40px] bg-slate-100 border-2 border-white shadow-xl flex items-center justify-center min-h-[300px]">
                   {React.createElement(MATERIALS[materialIdx].Component)}
                </div>
                <div className="text-left space-y-4">
                   <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${MATERIALS[materialIdx].tagColor}`}>{MATERIALS[materialIdx].tag}</span>
                   <h3 className="text-3xl font-black text-slate-900 leading-tight">{MATERIALS[materialIdx].name}</h3>
                   <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                      <p className="text-xs font-bold text-primary mb-1">Purpose:</p>
                      <p className="text-sm text-slate-600 leading-relaxed italic">"{MATERIALS[materialIdx].reason}"</p>
                   </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center w-full">
            <div className="rounded-[40px] bg-slate-900 p-10 h-[400px] flex items-center justify-center relative overflow-hidden shadow-2xl">
               <FlaskExpansionSVG temp={20} liquidType={liquidType} isHeating={false} />
               {setupPhase === 0 && <div className="absolute top-10 p-3 bg-sky-500 text-white text-xs font-bold rounded-xl animate-bounce">Fill the Flask First</div>}
            </div>
            <div className="space-y-6">
               <h2 className="text-3xl font-black font-heading text-slate-900 leading-tight">Apparatus Assembly</h2>
               <div className="space-y-3">
                  {[
                    "Fill the round bottom flask to the brim with colored water.",
                    "Insert the stopper tightly with the capillary tube through it.",
                    "Place the flask into the water bath reservoir.",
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
               <Button onClick={() => setSetupPhase(p => p + 1)} disabled={setupPhase >= 3} className="w-full h-14 rounded-2xl font-black text-lg bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20">
                  {setupPhase < 3 ? "Complete Next Step" : "Assembly Finished"}
               </Button>
            </div>
          </div>
        )}

        {/* ══ STEP 3: INVESTIGATION ══════════════════════════════════ */}
        {step === 3 && (
          <div className="flex flex-col gap-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
               <div className="flex flex-col gap-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Liquid</span>
                  {["water", "alcohol"].map(type => (
                    <button key={type} onClick={() => { setLiquidType(type); setTemperature(20); setIsHeating(false); }}
                      disabled={isHeating}
                      className={`p-6 rounded-[30px] border-2 text-left transition-all ${
                        liquidType === type ? "border-primary bg-primary/5 shadow-lg" : "border-slate-100 hover:border-primary/20"
                      }`}>
                       <p className="text-sm font-black uppercase tracking-tight text-slate-800">{type}</p>
                       <p className="text-[10px] font-bold text-slate-500">{type === "water" ? "Lower expansion" : "Higher expansion"}</p>
                    </button>
                  ))}
                  <div className="p-4 rounded-[30px] bg-amber-50 border border-amber-200 mt-4">
                     <p className="text-[10px] font-black text-amber-700 uppercase mb-2 flex items-center gap-2"><Info className="w-3 h-3" /> Note</p>
                     <p className="text-[10px] font-medium text-amber-800 leading-tight">Observe the liquid rising in the narrow tube as it gains thermal energy.</p>
                  </div>
               </div>

               <div className="lg:col-span-3 space-y-6">
                  <div className="relative w-full h-[400px] bg-slate-900 rounded-[50px] shadow-2xl flex flex-col items-center justify-center overflow-hidden">
                     <FlaskExpansionSVG temp={temperature} liquidType={liquidType} isHeating={isHeating} />
                     
                     <div className="absolute bottom-10 flex items-center gap-4 p-4 rounded-[30px] bg-white/10 backdrop-blur-md border border-white/20">
                        <Button onClick={() => setIsHeating(true)} disabled={isHeating || temperature >= 80} className="h-14 px-10 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black shadow-lg group">
                           <Flame className={`w-5 h-5 mr-2 ${isHeating ? "animate-pulse" : "group-hover:scale-125"}`} />
                           {isHeating ? "HEATING..." : "START HEATING"}
                        </Button>
                        <Button onClick={() => { setTemperature(20); setIsHeating(false); }} variant="outline" className="h-14 rounded-2xl text-white border-white/20 hover:bg-white/10">
                           <RotateCcw className="w-5 h-5" />
                        </Button>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-6 rounded-[35px] bg-slate-100 flex flex-col items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase mb-1">Temperature Rise</span>
                        <div className="flex items-baseline gap-1">
                           <span className="text-4xl font-black text-primary">{temperature.toFixed(1)}</span>
                           <span className="text-xl font-bold text-slate-500">°C</span>
                        </div>
                     </div>
                     <Button onClick={recordTrial} disabled={temperature < 40} className="rounded-[35px] bg-slate-900 text-white text-lg font-black shadow-xl h-full active:scale-95 transition-all">
                        RECORD DATA POINT
                     </Button>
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
                <p className="text-slate-500 font-bold">Comparison of thermal expansion across liquids</p>
             </div>
             <div className="rounded-[40px] border-4 border-slate-900 overflow-hidden bg-white shadow-2xl">
                <table className="w-full">
                   <thead className="bg-slate-900 text-white">
                      <tr>
                         <th className="px-8 py-6 text-left text-xs font-black uppercase tracking-widest">Liquid</th>
                         <th className="px-8 py-6 text-center text-xs font-black uppercase tracking-widest">Start Temp (°C)</th>
                         <th className="px-8 py-6 text-center text-xs font-black uppercase tracking-widest">Final Temp (°C)</th>
                         <th className="px-8 py-6 text-right text-xs font-black uppercase tracking-widest">Expansion Height</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 font-bold">
                      {trials.map((t, i) => (
                        <tr key={i} className="hover:bg-primary/5 transition-colors">
                           <td className="px-8 py-6 text-primary uppercase font-black">{t.type}</td>
                           <td className="px-8 py-6 text-center">{t.start}°C</td>
                           <td className="px-8 py-6 text-center">{t.end.toFixed(1)}°C</td>
                           <td className="px-8 py-6 text-right">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${t.type === "alcohol" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                                 {t.height.toFixed(1)} Units
                              </span>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* ══ STEP 5: CONCLUSION ═════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full">
             <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto text-white shadow-2xl">
                   <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-4xl font-black font-heading text-slate-900">Lab Conclusion</h2>
                <p className="text-lg text-slate-500 font-medium">Kinetic theory explains the expansion of liquids upon heating.</p>
             </div>

             <div className="space-y-3">
                {DISCOVERY_QS.map((item, i) => (
                  <div key={i} className={`rounded-[30px] border-2 overflow-hidden ${item.border}`}>
                    <button onClick={() => toggleQ(i)} className={`w-full text-left px-8 py-6 flex items-center justify-between gap-4 ${item.bg}`}>
                       <span className={`text-base font-black ${item.color}`}>{item.q}</span>
                       <ChevronRight className={`w-5 h-5 shrink-0 ${item.color} transition-transform ${revealedQs.includes(i) ? "rotate-90" : ""}`} />
                    </button>
                    <AnimatePresence>
                       {revealedQs.includes(i) && (
                         <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                            <p className="px-8 py-6 text-sm text-slate-600 leading-relaxed border-t border-slate-200/50 bg-white">
                               {item.a}
                            </p>
                         </motion.div>
                       )}
                    </AnimatePresence>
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
