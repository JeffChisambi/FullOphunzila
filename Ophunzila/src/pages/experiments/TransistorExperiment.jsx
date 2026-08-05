import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Zap, Play, CheckCircle2, ChevronRight,
  AlertTriangle, Lightbulb, ToggleLeft, ToggleRight,
  Cpu, ArrowRight, Activity, Pointer, Info
} from "lucide-react";
import { useExperimentNav } from "@/hooks/useExperimentNav";
import ExperimentShell from "@/components/lab/ExperimentShell";

import BatterySVG from "@/components/lab/electrical/BatterySVG";
import ResistorSVG from "@/components/lab/electrical/ResistorSVG";
import LEDSVGComponent from "@/components/lab/electrical/LEDSVGComponent";
import WiresSVG from "@/components/lab/electrical/WiresSVG";

/* --- Custom SVG Components --------------------------------- */

function TransistorIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" opacity="0.3" stroke="none" fill="currentColor" />
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="6" x2="12" y2="18" />
      <line x1="4" y1="12" x2="12" y2="12" />
      <path d="M12 16l4 4" />
      <path d="M16 20h-3" />
      <path d="M16 20v-3" />
      <line x1="12" y1="8" x2="16" y2="4" />
    </svg>
  );
}

function TransistorComponentSVG() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
       <path d="M20 40 L80 40 A30 30 0 0 1 20 40 Z" fill="#1e293b" />
       <rect x="30" y="25" width="40" height="15" fill="#334155" />
       {/* Pins: C, B, E */}
       <rect x="35" y="55" width="4" height="35" fill="#94a3b8" />
       <rect x="48" y="55" width="4" height="35" fill="#94a3b8" />
       <rect x="61" y="55" width="4" height="35" fill="#94a3b8" />
       <text x="37" y="38" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">C</text>
       <text x="50" y="38" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">B</text>
       <text x="63" y="38" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">E</text>
    </svg>
  );
}

function SwitchComponentSVG({ closed }) {
  return (
    <svg viewBox="0 0 100 50" className="w-full h-full drop-shadow-md">
       <circle cx="20" cy="25" r="5" fill="#475569" />
       <circle cx="80" cy="25" r="5" fill="#475569" />
       <motion.line 
         initial={{ x1: 20, y1: 25, x2: 75, y2: 5 }}
         x1="20" y1="25" 
         animate={{ x2: closed ? 80 : 75, y2: closed ? 25 : 5 }} 
         stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" 
       />
    </svg>
  );
}

function TransistorCircuitSVG({ switchClosed = false, phase = 4, showLabels = false }) {
  // phase: 0=board, 1=battery, 2=transistor, 3=resistors+led, 4=wires
  const isSetup = phase < 4;
  
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full overflow-visible">
       {/* Breadboard background */}
       <rect x="20" y="20" width="360" height="260" rx="15" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
       
       {/* Component Placements */}
       {phase >= 1 && (
         <g transform="translate(50, 160) scale(0.35)">
            <BatterySVG voltage={9} />
            {showLabels && <text x="50" y="100" fontSize="24" fill="#475569" fontWeight="bold">9V</text>}
         </g>
       )}

       {phase >= 2 && (
         <g transform="translate(200, 150) scale(0.4)">
            <TransistorComponentSVG />
            {showLabels && <text x="50" y="130" textAnchor="middle" fontSize="20" fill="#475569" fontWeight="bold">BC547</text>}
         </g>
       )}

       {phase >= 3 && (
         <>
           {/* Collector Resistor */}
           <g transform="translate(200, 70) scale(0.35) rotate(90)">
              <ResistorSVG />
              {showLabels && <text x="80" y="-30" fontSize="26" fill="#475569" fontWeight="bold" transform="rotate(-90)">330Ω</text>}
           </g>
           
           {/* Base Resistor */}
           <g transform="translate(130, 162) scale(0.35)">
              <ResistorSVG />
              {showLabels && <text x="80" y="50" textAnchor="middle" fontSize="26" fill="#475569" fontWeight="bold">10kΩ</text>}
           </g>

           {/* LED */}
           <g transform="translate(260, 40) scale(0.35)">
              <LEDSVGComponent color="#3b82f6" on={switchClosed && phase === 4} />
           </g>

           {/* Switch */}
           <g transform="translate(100, 220) scale(0.35)">
              <SwitchComponentSVG closed={switchClosed} />
           </g>
         </>
       )}

       {/* Wires */}
       {phase >= 4 && (
         <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Battery + to Switch */}
            <path d="M 80 160 L 80 229 L 107 229" stroke="#ef4444" />
            {/* Battery + to LED Anode (+) */}
            <path d="M 80 160 L 80 35 L 301 35 L 301 127" stroke="#ef4444" />
            
            {/* Switch Right to Base Resistor */}
            <path d="M 128 229 L 128 169 L 130 169" stroke="#3b82f6" />
            
            {/* Base Resistor to Transistor Base (Middle Pin) */}
            <path d="M 186 169 L 219 169 L 219 186" stroke="#3b82f6" />
            
            {/* LED Cathode (-) to Collector Resistor Top */}
            <path d="M 296 125 L 296 60 L 193 60 L 193 70" stroke="#eab308" />
            
            {/* Collector Resistor Bottom to Transistor Collector (Left Pin) */}
            <path d="M 193 126 L 193 140 L 214 140 L 214 186" stroke="#eab308" />
            
            {/* Transistor Emitter (Right Pin) to Battery - */}
            <path d="M 224 186 L 224 250 L 62 250 L 62 160" stroke="#1e293b" />

            {/* Current Animations */}
            <AnimatePresence>
              {switchClosed && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {/* Base Current (Small, Blue) */}
                  <path d="M 80 160 L 80 229 L 107 229 M 128 229 L 128 169 L 130 169 L 186 169 L 219 169 L 219 186 L 224 186 L 224 250 L 62 250 L 62 160" 
                        stroke="#60a5fa" strokeWidth="2" strokeDasharray="5 5"
                        animate={{ strokeDashoffset: [20, 0] }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />
                  
                  {/* Collector Current (Large, Yellow) */}
                  <path d="M 80 160 L 80 35 L 301 35 L 301 127 M 296 125 L 296 60 L 193 60 L 193 70 L 193 126 L 193 140 L 214 140 L 214 186 L 224 186 L 224 250 L 62 250 L 62 160" 
                        stroke="#facc15" strokeWidth="4" strokeDasharray="10 10"
                        animate={{ strokeDashoffset: [40, 0] }} transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }} />
                </motion.g>
              )}
            </AnimatePresence>
         </g>
       )}
    </svg>
  );
}

/* --- Stage definitions ------------------------------------- */
const STEPS = [
  { id: 0, label: "Intro" },
  { id: 1, label: "Materials" },
  { id: 2, label: "Setup" },
  { id: 3, label: "Cutoff State" },
  { id: 4, label: "Saturation State" },
  { id: 5, label: "Conclusion" },
];
const TOTAL_STEPS = STEPS.length;

const THEME = {
  iconBg:    "bg-primary/10",
  iconColor: "text-primary",
  done:      "bg-primary",
  current:   "bg-primary",
  label:     "text-primary",
  dot:       "hsl(160,63%,32%)",
  button:    "bg-primary hover:bg-primary/90 text-white border-0",
};

/* --- Materials list ---------------------------------------- */
const MATERIALS = [
  {
    id: "transistor",
    name: "NPN Transistor (BC547)",
    material: "Silicon semiconductor",
    reason: "The main switching component. A small current at the Base (B) allows a much larger current to flow from the Collector (C) to the Emitter (E).",
    tag: "Semiconductor",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <TransistorComponentSVG />,
  },
  {
    id: "resistorBase",
    name: "Base Resistor (10 kΩ)",
    material: "Carbon film",
    reason: "Protects the transistor's base by limiting the input current. Without it, the base-emitter junction would act like a short circuit and burn out.",
    tag: "Protection",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <ResistorSVG />,
  },
  {
    id: "led",
    name: "LED & Collector Resistor",
    material: "GaN / GaAsP",
    reason: "The load. The LED lights up to visually indicate when the transistor is conducting (switched ON). A 330Ω resistor protects the LED.",
    tag: "Indicator",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <LEDSVGComponent color="#3b82f6" on={false} />,
  },
  {
    id: "switch",
    name: "Push-Button Switch",
    material: "Mechanical contacts",
    reason: "Used to apply voltage to the base. It represents our 'input signal'. When pressed, the transistor enters saturation (ON).",
    tag: "Input Control",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    Component: () => <SwitchComponentSVG closed={false} />,
  },
];

/* --- Discovery Q&A ----------------------------------------- */
const DISCOVERY_QS = [
  {
    q: "Why not just connect the LED directly to the switch?",
    a: "While you could for a simple LED, the transistor acts as an amplifier and a relay. A microscopic signal from a microchip (like a computer processor) can't power a motor or a bright LED directly. It uses a tiny base current to 'switch on' a massive collector current.",
    color: "text-primary", bg: "bg-primary/8", border: "border-primary/25",
  },
  {
    q: "What happens if we remove the base resistor?",
    a: "The base-emitter junction behaves exactly like a forward-biased diode. It drops about 0.7V. If connected directly to 9V, a huge current would flow, destroying the transistor instantly. The 10kΩ resistor limits this base current to a safe ≈0.8 mA.",
    color: "text-primary", bg: "bg-primary/8", border: "border-primary/25",
  },
  {
    q: "What is the 'Cutoff' region?",
    a: "Cutoff is when the base voltage is less than 0.7V. No base current flows, meaning no collector current can flow. The transistor acts as an open switch.",
    color: "text-primary", bg: "bg-primary/8", border: "border-primary/25",
  },
];

/* --- Main page --------------------------------------------- */
export default function TransistorExperiment() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [setupPhase, setSetupPhase]   = useState(0);
  const [switchClosed, setSwitchClosed] = useState(false);
  const [revealedQs, setRevealedQs]   = useState([]);
  
  const [pulseGuide, setPulseGuide]   = useState(true);

  const resetAll = useCallback(() => {
    setMaterialIdx(0);
    setSetupPhase(0);
    setSwitchClosed(false);
    setRevealedQs([]);
    setPulseGuide(true);
  }, []);

  const { step, dir, goTo, next, back, reset } = useExperimentNav(TOTAL_STEPS, resetAll);

  const canAdvance = (() => {
    if (step === 2) return setupPhase >= 4;
    if (step === 3) return true; // Can read cutoff and proceed
    if (step === 4) return switchClosed; // Must turn on
    return true;
  })();

  const toggleQ = (i) => setRevealedQs(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  return (
    <ExperimentShell
      title="Transistor as a Switch"
      subject="Physics · Electronics"
      icon={Cpu}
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
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Cpu className="w-10 h-10 text-primary" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
                Physics · Electronics
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">
                Transistor Switching
              </h2>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                The transistor is the fundamental building block of modern electronics.
                It can act as an amplifier or, most crucially for computers, as an <strong className="text-foreground">electronic switch</strong>.
                In this experiment, you will observe how a microscopic input current can control a much larger output current.
              </p>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-md">
              {[
                { label: "Base (B)",     value: "Control", sub: "Input signal" },
                { label: "Collector (C)",value: "Load",    sub: "Main current in" },
                { label: "Emitter (E)",  value: "Ground",  sub: "Current out" },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-xl bg-card border border-border text-center">
                  <p className="text-lg font-extrabold font-heading text-primary">{s.value}</p>
                  <p className="text-xs font-semibold text-foreground mt-1">{s.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>

            <div className="w-full p-4 rounded-2xl bg-primary/5 border border-primary/20 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-primary mb-2">The Golden Rule</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                For an NPN transistor to turn ON, the Base must be at least <strong className="text-foreground">0.7V</strong> higher than the Emitter. 
                When this happens, the Collector-Emitter path opens up, allowing heavy current to flow.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Press <strong>Next</strong> to meet your equipment.</p>
          </div>
        )}

        {/* ══ STEP 1: MATERIALS ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="flex flex-col gap-6 w-full">
            <div className="text-center">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
                Step 1 of 5 — Equipment
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Meet Your Equipment</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl mx-auto">
                Select each component to learn its role in the switching circuit.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {MATERIALS.map((m, i) => (
                <button key={m.id} onClick={() => setMaterialIdx(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    materialIdx === i
                      ? "bg-primary text-white border-primary shadow-md"
                      : "bg-card text-muted-foreground border-border hover:border-primary/30"
                  }`}>
                  {m.name.split(" ")[0]}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={materialIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  <div className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-10 flex items-center justify-center min-h-[260px]">
                  <div className="w-full max-w-[120px] mx-auto">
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

                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/15">
                    <p className="text-xs font-bold text-primary mb-1.5">Why this component?</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{MATERIALS[materialIdx].reason}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 2: SETUP ══════════════════════════════════════════ */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center w-full">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}
              className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-4 flex items-center justify-center min-h-[300px] relative">
              <TransistorCircuitSVG phase={setupPhase} showLabels={true} />
            </motion.div>

            <div className="space-y-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
                  Step 2 of 5 — Assembly
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Construct the Circuit</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Connect the components to build a basic transistor switch. 
              </p>

              <div className="space-y-2">
                {[
                  { label: "Connect 9V Power Supply", phase: 1 },
                  { label: "Place NPN Transistor", phase: 2 },
                  { label: "Add Switch, LED, and Resistors", phase: 3 },
                  { label: "Wire everything together", phase: 4 },
                ].map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                    className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                      setupPhase > i ? "border-green-400 bg-green-500/8 opacity-70" : setupPhase === i ? "border-primary/40 bg-primary/8" : "border-border bg-card opacity-50"
                    }`}>
                    <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                      setupPhase > i ? "bg-green-500 text-white" : setupPhase === i ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      {setupPhase > i ? "✓" : i + 1}
                    </span>
                    <span className={`text-sm ${setupPhase === i ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{item.label}</span>
                  </motion.div>
                ))}
              </div>

              {setupPhase < 4 ? (
                <Button onClick={() => setSetupPhase(p => Math.min(p + 1, 4))} className="w-full gap-2 bg-primary hover:bg-primary/90 text-white border-0">
                  {setupPhase === 0 ? "Add Battery" : setupPhase === 1 ? "Add Transistor" : setupPhase === 2 ? "Add Components" : "Connect Wires"} →
                </Button>
              ) : (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-green-500/8 border border-green-500/25 text-center">
                  <p className="text-sm font-bold text-green-700">✓ Circuit assembled successfully!</p>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ══ STEP 3: CUTOFF STATE ═══════════════════════════════════ */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start w-full">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl border-2 border-slate-500/20 bg-slate-50 p-4 min-h-[300px]">
              <TransistorCircuitSVG phase={4} switchClosed={false} />
            </motion.div>

            <div className="space-y-6">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
                  State 1: OFF
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground">The Cutoff Region</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Notice that the switch is <strong className="text-foreground">OPEN</strong>. No current is flowing into the Base of the transistor. 
                Because the base voltage is 0V (less than 0.7V), the transistor acts as an open circuit between the Collector and Emitter.
              </p>

              <div className="p-4 rounded-2xl bg-card border border-border shadow-sm space-y-3">
                 <div className="flex justify-between items-center pb-2 border-b border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Input (Base) Current</span>
                    <span className="text-sm font-black text-foreground">0.0 µA</span>
                 </div>
                 <div className="flex justify-between items-center pb-2 border-b border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Load (Collector) Current</span>
                    <span className="text-sm font-black text-foreground">0.0 mA</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-muted-foreground uppercase">LED Status</span>
                    <span className="text-sm font-black text-muted-foreground">OFF</span>
                 </div>
              </div>
              
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex gap-2">
                 <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                 <p className="text-xs text-primary leading-relaxed">
                    Even though the 9V battery is connected to the LED and the Collector, no current can flow because the Transistor is blocking the path to ground.
                 </p>
              </div>
            </div>
          </div>
        )}

        {/* ══ STEP 4: SATURATION STATE ═══════════════════════════════ */}
        {step === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start w-full">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 p-4 min-h-[300px] relative">
              <TransistorCircuitSVG phase={4} switchClosed={switchClosed} />
              
              {/* Interactive Switch Pointer */}
              {!switchClosed && pulseGuide && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ repeat: Infinity, duration: 1, repeatType: "reverse" }}
                  className="absolute top-[160px] left-[50px] flex items-center gap-2"
                >
                  <Pointer className="w-6 h-6 text-primary rotate-90" />
                  <span className="text-xs font-bold bg-primary text-white px-2 py-1 rounded-lg">Press Switch</span>
                </motion.div>
              )}
            </motion.div>

            <div className="space-y-6">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
                  State 2: ON
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground">The Saturation Region</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Click the button below to close the switch. Watch how a tiny current triggers a massive reaction.
              </p>

              <Button 
                onClick={() => { setSwitchClosed(!switchClosed); setPulseGuide(false); }} 
                className="w-full h-14 text-lg font-black transition-all bg-primary hover:bg-primary/90 shadow-primary/20 shadow-xl"
              >
                {switchClosed ? <><ToggleRight className="mr-2 w-6 h-6" /> Switch Closed (Transistor ON)</> : <><ToggleLeft className="mr-2 w-6 h-6" /> Close the Switch</>}
              </Button>

              <AnimatePresence>
                {switchClosed && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                       <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-xs font-bold text-slate-400 uppercase">Input (Base) Current</span>
                          <span className="text-sm font-black text-primary">0.83 mA</span>
                       </div>
                       <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-xs font-bold text-slate-400 uppercase">Load (Collector) Current</span>
                          <span className="text-sm font-black text-amber-500">20.6 mA</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-400 uppercase">LED Status</span>
                          <span className="text-sm font-black text-green-600">GLOWING 💡</span>
                       </div>
                    </div>
                    
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 mt-4">
                       <p className="text-sm font-bold text-green-800 mb-1">Amplification at work!</p>
                       <p className="text-xs text-green-700 leading-relaxed">
                          A tiny 0.83mA current at the Base "opened the gate", allowing a much larger 20.6mA current to flow through the Collector and power the LED.
                       </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* ══ STEP 5: CONCLUSION ══════════════════════════════════════ */}
        {step === 5 && (
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="text-center">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
                🏁 Conclusion
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading mb-2">The Digital Foundation</h2>
              <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
                This exact switching action is how computers process 1s and 0s. A small signal controls a larger pathway.
              </p>
            </motion.div>

            <div className="space-y-3">
              {[
                { title: "Switching Action", desc: "A transistor has no moving parts, yet it acts identically to a mechanical switch, turning a load ON or OFF instantly.", color: "text-primary", bg: "bg-primary/8", border: "border-primary/20" },
                { title: "Current Amplification", desc: "The transistor uses a small input current (Base) to regulate a much larger output current (Collector).", color: "text-primary", bg: "bg-primary/8", border: "border-primary/20" },
                { title: "Logic Gates", desc: "By combining multiple transistors acting as switches, engineers create logical operations (AND, OR, NOT) that power all computing.", color: "text-primary", bg: "bg-primary/8", border: "border-primary/20" },
              ].map((f, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }}
                  className={`flex gap-3 p-4 rounded-xl border ${f.border} ${f.bg}`}>
                  <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${f.color}`} />
                  <div>
                    <p className={`text-sm font-semibold font-heading ${f.color} mb-0.5`}>{f.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-heading mb-3">Deeper Questions</p>
              <div className="space-y-2">
                {DISCOVERY_QS.map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.08 }} className={`rounded-xl border overflow-hidden ${item.border}`}>
                    <button onClick={() => toggleQ(i)} className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 ${item.bg}`}>
                      <span className={`text-sm font-semibold ${item.color}`}>{item.q}</span>
                      <ChevronRight className={`w-4 h-4 shrink-0 ${item.color} transition-transform ${revealedQs.includes(i) ? "rotate-90" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {revealedQs.includes(i) && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                          <p className="px-4 py-3 text-xs text-muted-foreground leading-relaxed border-t border-border/50 bg-white">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>

            <Button onClick={reset} className="w-fit mx-auto mt-6 h-12 px-8 rounded-full bg-slate-900 text-white font-bold shadow-xl active:scale-95 transition-all">
                Restart Laboratory
            </Button>
          </div>
        )}

      </div>
    </ExperimentShell>
  );
}
