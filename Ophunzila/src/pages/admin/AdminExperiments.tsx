import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Edit3, CheckCircle2, XCircle, ChevronLeft, Save, RotateCcw } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useCanvasEditor, buildTransform, Comp } from "@/hooks/useCanvasEditor";
import { getToken } from "@/lib/api";
import BatterySVG from "@/components/lab/electrical/BatterySVG";
import ResistorSVG from "@/components/lab/electrical/ResistorSVG";
import LEDSVGComponent from "@/components/lab/electrical/LEDSVGComponent";

/* -- Simple inline SVG shapes for experiment-specific components -- */
const TransistorSVG = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <ellipse cx="50" cy="45" rx="38" ry="22" fill="#1e293b"/>
    <rect x="30" y="25" width="40" height="20" fill="#334155"/>
    <rect x="35" y="60" width="4" height="30" fill="#94a3b8"/>
    <rect x="48" y="60" width="4" height="30" fill="#94a3b8"/>
    <rect x="61" y="60" width="4" height="30" fill="#94a3b8"/>
    <text x="37" y="40" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">C</text>
    <text x="50" y="40" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">B</text>
    <text x="63" y="40" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">E</text>
  </svg>
);
const SwitchSVG = () => (
  <svg viewBox="0 0 100 50" className="w-full h-full">
    <circle cx="20" cy="25" r="5" fill="#475569"/>
    <circle cx="80" cy="25" r="5" fill="#475569"/>
    <line x1="20" y1="25" x2="75" y2="5" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round"/>
  </svg>
);
const FlaskSVG = () => (
  <svg viewBox="0 0 80 120" className="w-full h-full">
    <path d="M28 10 L28 50 L8 90 Q5 100 15 105 L65 105 Q75 100 72 90 L52 50 L52 10 Z" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="3"/>
    <line x1="23" y1="10" x2="57" y2="10" stroke="#64748b" strokeWidth="4" strokeLinecap="round"/>
  </svg>
);
const PulleyWeightSVG = () => (
  <svg viewBox="0 0 80 120" className="w-full h-full">
    <circle cx="40" cy="25" r="20" fill="none" stroke="#64748b" strokeWidth="4"/>
    <circle cx="40" cy="25" r="5" fill="#64748b"/>
    <line x1="40" y1="45" x2="40" y2="75" stroke="#94a3b8" strokeWidth="2"/>
    <rect x="20" y="75" width="40" height="40" rx="4" fill="#64748b"/>
    <text x="40" y="100" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">W</text>
  </svg>
);
const LensSVG = () => (
  <svg viewBox="0 0 40 120" className="w-full h-full">
    <path d="M20 10 Q35 60 20 110 Q5 60 20 10 Z" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="2"/>
  </svg>
);
const RulerSVG = () => (
  <svg viewBox="0 0 200 40" className="w-full h-full">
    <rect x="0" y="5" width="200" height="30" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="2"/>
    {[0,20,40,60,80,100,120,140,160,180,200].map(x=><line key={x} x1={x} y1="5" x2={x} y2={x%40===0?35:20} stroke="#92400e" strokeWidth="1.5"/>)}
  </svg>
);

function renderComp(label: string) {
  if (label.startsWith("Battery"))    return <BatterySVG voltage={9}/>;
  if (label.startsWith("Transistor")) return <TransistorSVG/>;
  if (label.startsWith("R-") || label.startsWith("Resistor")) return <ResistorSVG/>;
  if (label.startsWith("LED"))        return <LEDSVGComponent color="#3b82f6" on={false}/>;
  if (label.startsWith("Switch"))     return <SwitchSVG/>;
  if (label.startsWith("Flask") || label.startsWith("Liquid")) return <FlaskSVG/>;
  if (label.startsWith("Weight") || label.startsWith("Mass") || label.startsWith("Pulley")) return <PulleyWeightSVG/>;
  if (label.startsWith("Lens"))       return <LensSVG/>;
  if (label.startsWith("Ruler") || label.startsWith("Metre")) return <RulerSVG/>;
  return <circle cx="50" cy="50" r="40" fill="#e2e8f0"/>;
}

/* -- Catalogue -- */
type Exp = { title:string; subject:string; diff:string; path:string; ok:boolean; file:string; accent:string; components:Comp[] };

const EXPS: Exp[] = [
  { title:"Transistor Switching", subject:"Physics", diff:"Medium", path:"/experiment/transistor", ok:true, file:"TransistorExperiment.jsx", accent:"#3b82f6",
    components:[
      { label:"Battery",     x:50,  y:160, scale:0.35, rotate:0,  originalTransform:"translate(50, 160) scale(0.35)" },
      { label:"Transistor",  x:200, y:150, scale:0.40, rotate:0,  originalTransform:"translate(200, 150) scale(0.4)" },
      { label:"R-Collector", x:200, y:70,  scale:0.35, rotate:90, originalTransform:"translate(200, 70) scale(0.35) rotate(90)" },
      { label:"R-Base",      x:130, y:162, scale:0.35, rotate:0,  originalTransform:"translate(130, 162) scale(0.35)" },
      { label:"LED",         x:260, y:40,  scale:0.35, rotate:0,  originalTransform:"translate(260, 40) scale(0.35)" },
      { label:"Switch",      x:100, y:220, scale:0.35, rotate:0,  originalTransform:"translate(100, 220) scale(0.35)" },
    ]},
  { title:"Diode Rectification", subject:"Physics", diff:"Medium", path:"/experiment/diode-rectification", ok:true, file:"DiodeExperiment.jsx", accent:"#7c3aed", components:[] },
  { title:"Simple Electric Circuits", subject:"Physics", diff:"Medium", path:"/experiment/circuits", ok:true, file:"CircuitExperiment.jsx", accent:"#d97706", components:[] },
  { title:"Simple Pendulum", subject:"Physics", diff:"Easy", path:"/experiment/pendulum", ok:true, file:"PendulumExperiment.jsx", accent:"#0d6644", components:[] },
  { title:"Measuring Speed", subject:"Physics", diff:"Easy", path:"/experiment/speed", ok:true, file:"SpeedExperiment.jsx", accent:"#0284c7", components:[] },
  { title:"Expansion of Liquids", subject:"Physics", diff:"Medium", path:"/experiment/liquid-expansion", ok:true, file:"LiquidExpansionExperiment.jsx", accent:"#0ea5e9",
    components:[
      { label:"Flask", x:160, y:80, scale:0.6, rotate:0, originalTransform:"translate(160, 80) scale(0.6)" },
    ]},
  { title:"Principle of Moments", subject:"Physics", diff:"Medium", path:"/experiment/moments", ok:true, file:"MomentsExperiment.jsx", accent:"#d97706",
    components:[
      { label:"Ruler/Beam", x:40, y:130, scale:0.7, rotate:0, originalTransform:"translate(40, 130) scale(0.7)" },
      { label:"Weight Left",  x:70,  y:150, scale:0.4, rotate:0, originalTransform:"translate(70, 150) scale(0.4)" },
      { label:"Weight Right", x:240, y:150, scale:0.4, rotate:0, originalTransform:"translate(240, 150) scale(0.4)" },
    ]},
  { title:"Newton's Second Law", subject:"Physics", diff:"Medium", path:"/experiment/newton-second-law", ok:true, file:"NewtonsSecondLawExperiment.jsx", accent:"#dc2626",
    components:[
      { label:"Pulley", x:300, y:50, scale:0.5, rotate:0, originalTransform:"translate(300, 50) scale(0.5)" },
      { label:"Mass/Weight", x:310, y:150, scale:0.45, rotate:0, originalTransform:"translate(310, 150) scale(0.45)" },
    ]},
  { title:"Atomic Structure", subject:"Chemistry", diff:"Easy", path:"/experiment/atomic-structure", ok:true, file:"AtomicStructureExperiment.jsx", accent:"#0369a1", components:[] },
  { title:"Acid–Base Titration", subject:"Chemistry", diff:"Medium", path:"/experiment/titration", ok:true, file:"TitrationExperiment.jsx", accent:"#0e7490", components:[] },
  { title:"Wave Properties", subject:"Physics", diff:"Medium", path:"#", ok:false, file:"", accent:"#7c3aed", components:[] },
];

const DIFF_CLS:Record<string,string> = { Easy:"bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400", Medium:"bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400", Hard:"bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400" };

/* -- Canvas Editor -- */
function CanvasEditor({ exp, onBack }: { exp:Exp; onBack:()=>void }) {
  const { svgRef, comps, selected, drag, startMove, startScale, onMouseMove, onMouseUp, updateComp, deselect } = useCanvasEditor(exp.components);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg]       = useState<{text:string;ok:boolean}|null>(null);

  const reset = () => useCanvasEditor(exp.components);

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const replacements = comps.map((c,i) => ({
        from: exp.components[i].originalTransform,
        to:   buildTransform(c),
      })).filter(r => r.from !== r.to && r.from);

      if (replacements.length === 0) { setMsg({text:"No changes to save.",ok:true}); setSaving(false); return; }

      const res = await fetch("/admin/experiments/save-layout", {
        method:"POST",
        headers:{ "Content-Type":"application/json", Authorization:`Bearer ${getToken()}` },
        body: JSON.stringify({ experimentFile: exp.file, replacements }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg({text:`✓ ${data.data.message}`,ok:true});
        // update originalTransform so next save compares against new values
        comps.forEach((c,i) => { exp.components[i].originalTransform = buildTransform(c); });
      } else {
        setMsg({text:`✗ ${data.message}`,ok:false});
      }
    } catch(e) { setMsg({text:"Network error.",ok:false}); }
    setSaving(false);
  };

  const sel = selected !== null ? comps[selected] : null;
  const W = 100; // component hit-box size in viewBox units

  return (
    <div className="flex flex-col h-full">
      {/* toolbar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-muted/30 shrink-0 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft size={14}/> All Experiments
        </button>
        <span className="text-muted-foreground text-xs">·</span>
        <span className="text-xs font-bold truncate">{exp.title}</span>
        <div className="ml-auto flex items-center gap-2 flex-wrap">
          {msg && <span className={`text-xs font-semibold px-3 py-1 rounded-full ${msg.ok?"bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400":"bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"}`}>{msg.text}</span>}
          <button onClick={save} disabled={saving}
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-60 transition-colors">
            <Save size={13}/>{saving?"Saving…":"Save to File"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* canvas */}
        <div className="flex-1 bg-muted/50 flex items-center justify-center p-4 min-h-0 overflow-hidden">
          <div className="w-full max-w-2xl aspect-[4/3] bg-card rounded-2xl shadow-lg border border-border overflow-hidden">
            <svg
              ref={svgRef}
              viewBox="0 0 400 300"
              className="w-full h-full select-none"
              style={{ cursor: drag ? "grabbing" : "default" }}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              onClick={deselect}
            >
              {/* breadboard bg */}
              <rect x="20" y="20" width="360" height="260" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/>
              {/* grid */}
              <defs>
                <pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0L0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect x="20" y="20" width="360" height="260" rx="12" fill="url(#g)"/>

              {comps.length === 0 && (
                <text x="200" y="155" textAnchor="middle" fill="#94a3b8" fontSize="13">
                  No components registered for this experiment yet.
                </text>
              )}

              {comps.map((c, i) => (
                <g key={i}
                  transform={buildTransform(c)}
                  onMouseDown={e => startMove(e, i)}
                  style={{ cursor: "grab" }}
                  onClick={e => { e.stopPropagation(); }}
                >
                  {/* 100×100 transparent hit area */}
                  <rect x="0" y="0" width={W} height={W} fill="transparent"/>
                  {/* actual component */}
                  <foreignObject x="0" y="0" width={W} height={W}>
                    <div style={{ width:"100%", height:"100%", pointerEvents:"none" }}>
                      {renderComp(c.label)}
                    </div>
                  </foreignObject>
                  {/* selection ring */}
                  {selected === i && (
                    <>
                      <rect x="-3" y="-3" width={W+6} height={W+6} fill="none" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="4 3" rx="3"/>
                      {/* scale handle – bottom-right corner */}
                      <rect
                        x={W-5} y={W-5} width="14" height="14" rx="3"
                        fill="#3b82f6" stroke="#fff" strokeWidth="1.5"
                        style={{ cursor:"nwse-resize" }}
                        onMouseDown={e => startScale(e, i)}
                      />
                      {/* label */}
                      <text x={W/2} y="-8" textAnchor="middle" fill="#3b82f6" fontSize="9" fontWeight="bold">{c.label}</text>
                    </>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* properties sidebar */}
        <div className="w-64 shrink-0 border-l border-border bg-card flex flex-col overflow-y-auto">
          <div className="px-4 py-3 border-b border-border">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Components</p>
          </div>
          <div className="flex-1 px-3 py-3 space-y-1">
            {comps.length === 0
              ? <p className="text-xs text-muted-foreground italic px-1">Add components to the EXPS catalogue in AdminExperiments.tsx.</p>
              : comps.map((c, i) => (
                <button key={i}
                  onClick={e => { e.stopPropagation(); updateComp(i, {}); /* just trigger re-render for selection */ }}
                  onMouseDown={e => { e.stopPropagation(); startMove(e as any, i); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${selected===i?"bg-primary text-white":"hover:bg-muted text-foreground"}`}
                >
                  {c.label}
                  <span className={`ml-2 font-mono text-[10px] ${selected===i?"text-white/70":"text-muted-foreground"}`}>
                    ({c.x},{c.y}) ×{c.scale}
                  </span>
                </button>
              ))
            }
          </div>

          {sel && (
            <div className="border-t border-border px-4 py-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{sel.label}</p>
              {(["x","y","scale","rotate"] as const).map(field => (
                <div key={field}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">{field}</label>
                  <input type="number"
                    step={field==="scale"?0.05:field==="rotate"?45:1}
                    value={field==="scale"? sel.scale : field==="rotate"? sel.rotate : field==="x"? sel.x : sel.y}
                    onChange={e => updateComp(selected!, { [field]: Number(e.target.value) })}
                    className="w-full mt-0.5 h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border px-4 py-3 text-[10px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Drag</strong> components to move.<br/>
            <strong className="text-foreground">Blue corner handle</strong> to resize.<br/>
            <strong className="text-foreground">Save</strong> writes directly to the experiment source file. Vite reloads automatically.
          </div>
        </div>
      </div>
    </div>
  );
}

/* -- List view -- */
export default function AdminExperiments() {
  const [search, setSearch]   = useState("");
  const [subject, setSubject] = useState("All");
  const [editing, setEditing] = useState<Exp|null>(null);

  const filtered = EXPS.filter(e => {
    const q = search.toLowerCase();
    return (e.title.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q))
      && (subject==="All" || e.subject===subject);
  });

  if (editing) return (
    <AdminLayout title={`Editing: ${editing.title}`} subtitle="Drag components to reposition · corner handle to resize · Save writes to file">
      <div className="h-[calc(100vh-57px)]">
        <CanvasEditor exp={editing} onBack={() => setEditing(null)}/>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Experiment Manager" subtitle="Select an experiment to open the visual layout editor">
      <div className="p-4 lg:p-6 space-y-5 max-w-5xl mx-auto">

        {/* stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label:"Total", val:EXPS.length, cls:"text-primary bg-primary/10" },
            { label:"Published", val:EXPS.filter(e=>e.ok).length, cls:"text-emerald-600 bg-emerald-50" },
            { label:"Hidden", val:EXPS.filter(e=>!e.ok).length, cls:"text-slate-500 bg-muted" },
          ].map(s=>(
            <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold ${s.cls}`}>{s.val}</div>
              <p className="text-sm font-semibold text-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <div className="relative flex-1 min-w-40">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…"
              className="w-full pl-9 h-9 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"/>
          </div>
          {["All","Physics","Chemistry","Biology","Agriculture"].map(s=>(
            <button key={s} onClick={()=>setSubject(s)}
              className={`px-3 h-9 rounded-lg text-sm font-semibold transition-colors ${subject===s?"bg-primary text-white":"bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
              {s}
            </button>
          ))}
        </div>

        {/* table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Experiment","Subject","Difficulty","Status",""].map(h=>(
                  <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((exp,i)=>(
                <motion.tr key={exp.title} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{delay:i*0.02}}
                  className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors group">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold">{exp.title}</p>
                      <p className="text-[10px] font-mono text-muted-foreground">{exp.path}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{exp.subject}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${DIFF_CLS[exp.diff]}`}>{exp.diff}</span>
                  </td>
                  <td className="px-4 py-3">
                    {exp.ok
                      ? <div className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 size={13}/><span className="text-xs font-semibold hidden sm:inline">Published</span></div>
                      : <div className="flex items-center gap-1.5 text-slate-400"><XCircle size={13}/><span className="text-xs font-semibold hidden sm:inline">Hidden</span></div>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={()=>setEditing(exp)}
                      className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-all">
                      <Edit3 size={12}/> Edit Layout
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
