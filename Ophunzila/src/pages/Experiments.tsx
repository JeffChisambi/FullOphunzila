import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FlaskConical, Atom, Zap, Flame, Microscope, Waves, Eye, Leaf,
  Layers, Activity, Lock, ArrowRight, Beaker, Droplets, Sun, Weight, Target, TrendingUp, Scale, Search, Cpu,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import ExperimentsNavIcon from "@/assets/customIcons/dashboardicons/ExperimentsNavIcon";
import ExperimentsIcon from "@/assets/customIcons/dashboardicons/ExperimentsIcon";
import { Input } from "@/components/ui/input";

/* -- Thumbnails -- */
import pendulumThumb from "@/assets/experimentsthumbnail/pendulum.png";
import densityThumb  from "@/assets/experimentsthumbnail/density.png";
import pressureThumb from "@/assets/experimentsthumbnail/pressure.png";
import circuitsThumb from "@/assets/experimentsthumbnail/circuits.png";
import refractionThumb from "@/assets/experimentsthumbnail/refraction.png";

/* -- Experiment catalogue ------------------------------------------------ */
const ALL_EXPERIMENTS = [
  {
    title: "Simple Pendulum",
    description: "Investigate how length affects the period. Plot T² vs L and calculate g experimentally.",
    icon: Activity,
    path: "/experiment/pendulum",
    accentBg: "from-emerald-500 to-teal-600",
    accentColor: "#2d7d52",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
    thumbnail: pendulumThumb,
  },
  {
    title: "Measuring Speed",
    description: "Measure the time taken for a car to travel a fixed distance and calculate its speed.",
    icon: Zap,
    path: "/experiment/speed",
    accentBg: "from-sky-400 to-blue-500",
    accentColor: "#0284c7",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Determining Acceleration",
    description: "Use a ticker timer and trolley to investigate constant acceleration on an inclined plane.",
    icon: Activity,
    path: "/experiment/acceleration",
    accentBg: "from-blue-500 to-indigo-600",
    accentColor: "#2563eb",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Newton's Second Law",
    description: "Verify the relationship between force, mass, and acceleration using a trolley and pulley system.",
    icon: Weight,
    path: "/experiment/newton-second-law",
    accentBg: "from-red-500 to-rose-600",
    accentColor: "#dc2626",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Principle of Moments",
    description: "Verify that clockwise moments equal anticlockwise moments for a system in equilibrium.",
    icon: Scale,
    path: "/experiment/moments",
    accentBg: "from-amber-400 to-orange-500",
    accentColor: "#d97706",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Expansion of Liquids",
    description: "Investigate how different liquids expand when heated using a flask and capillary tube.",
    icon: Droplets,
    path: "/experiment/liquid-expansion",
    accentBg: "from-sky-400 to-blue-600",
    accentColor: "#0ea5e9",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Transistor Switching",
    description: "Build an NPN transistor circuit and observe how a tiny base current switches a large collector current.",
    icon: Cpu,
    path: "/experiment/transistor",
    accentBg: "from-sky-500 to-indigo-600",
    accentColor: "#3b82f6",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Centre of Gravity",
    description: "Find the center of gravity of irregular shapes using the plumb line method.",
    icon: Target,
    path: "/experiment/center-of-gravity",
    accentBg: "from-amber-500 to-orange-600",
    accentColor: "#d97706",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Stability Experiment",
    description: "Explore how base width and CoG height affect whether an object topples when tilted.",
    icon: TrendingUp,
    path: "/experiment/stability",
    accentBg: "from-indigo-500 to-violet-600",
    accentColor: "#4f46e5",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Friction on Surfaces",
    description: "Investigate how different materials like glass, wood, and sandpaper affect frictional force.",
    icon: Layers,
    path: "/experiment/friction",
    accentBg: "from-amber-500 to-orange-600",
    accentColor: "#d97706",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Measuring Density",
    description: "Determine the density of irregular objects using the water displacement method.",
    icon: FlaskConical,
    path: "/experiment/density",
    accentBg: "from-green-600 to-emerald-700",
    accentColor: "#1e6b4a",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
    thumbnail: densityThumb,
  },
  {
    title: "Pressure in Liquids",
    description: "Probe how pressure changes with depth in water, oil, and mercury.",
    icon: Waves,
    path: "/experiment/pressure",
    accentBg: "from-blue-500 to-cyan-600",
    accentColor: "#1a6494",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
    thumbnail: pressureThumb,
  },
  {
    title: "Simple Electric Circuits",
    description: "Explore series and parallel circuits. Apply Ohm's Law, watch current flow.",
    icon: Zap,
    path: "/experiment/circuits",
    accentBg: "from-amber-400 to-orange-500",
    accentColor: "#d97706",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
    thumbnail: circuitsThumb,
  },
  {
    title: "Refraction Through Glass",
    description: "Fire a laser at a glass block and watch it bend. Verify Snell's Law, explore 5 optical materials.",
    icon: Eye,
    path: "/experiment/refraction",
    accentBg: "from-sky-400 to-cyan-500",
    accentColor: "#0369a1",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
    thumbnail: refractionThumb,
  },
  {
    title: "Thermal Expansion",
    description: "Heat iron, copper, and aluminum rods and watch atoms vibrate. Verify ΔL = αL₀ΔT.",
    icon: Flame,
    path: "/experiment/thermal",
    accentBg: "from-orange-500 to-red-500",
    accentColor: "#c2410c",
    subject: "Physics",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Virtual Lenses & Focal Length",
    description: "Drag an object along an optical bench, switch between convex and concave lenses.",
    icon: Eye,
    path: "/experiment/lens",
    accentBg: "from-violet-500 to-indigo-500",
    accentColor: "#7c3aed",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Relative Density of Liquids",
    description: "Fill a precision density bottle, weigh all three masses, apply the pyknometer formula.",
    icon: Droplets,
    path: "/experiment/relative-density",
    accentBg: "from-cyan-500 to-sky-600",
    accentColor: "#0891b2",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Diode Rectification",
    description: "Connect a 1N4007 diode in forward and reverse bias, watch the LED respond.",
    icon: Zap,
    path: "/experiment/diode-rectification",
    accentBg: "from-violet-500 to-purple-600",
    accentColor: "#7c3aed",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Simple Transformer",
    description: "Wind primary and secondary coils, explore how turns ratio controls voltage.",
    icon: Zap,
    path: "/experiment/transformer",
    accentBg: "from-indigo-500 to-violet-600",
    accentColor: "#6366f1",
    subject: "Physics",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Wave Properties",
    description: "Visualize transverse and longitudinal waves; control frequency and amplitude.",
    icon: Waves,
    path: "#",
    accentBg: "from-violet-500 to-fuchsia-600",
    accentColor: "#7c3aed",
    subject: "Physics",
    difficulty: "Medium",
    available: false,
  },
  {
    title: "Atomic Structure",
    description: "Fire alpha particles at gold foil and discover Rutherford's atomic model.",
    icon: Atom,
    path: "/experiment/atomic-structure",
    accentBg: "from-cyan-500 to-blue-600",
    accentColor: "#0369a1",
    subject: "Chemistry",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Acid–Base Titration",
    description: "Discover an unknown HCl concentration by dripping NaOH from a burette.",
    icon: FlaskConical,
    path: "/experiment/titration",
    accentBg: "from-cyan-500 to-sky-700",
    accentColor: "#0e7490",
    subject: "Chemistry",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Electrolysis of Copper Sulfate",
    description: "Pass DC current through copper sulfate solution and observe Cu²⁺ deposition.",
    icon: Zap,
    path: "/experiment/electrolysis",
    accentBg: "from-cyan-500 to-sky-600",
    accentColor: "#0891b2",
    subject: "Chemistry",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Preparation and Testing of Oxygen",
    description: "Heat KMnO₄ or decompose H₂O₂ to produce pure oxygen. Confirm with glowing splint tests.",
    icon: FlaskConical,
    path: "/experiment/oxygen",
    accentBg: "from-emerald-500 to-teal-600",
    accentColor: "#059669",
    subject: "Chemistry",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Reaction of Metals with Acids",
    description: "Drop magnesium, zinc, iron, or copper into dilute HCl or H₂SO₄.",
    icon: FlaskConical,
    path: "/experiment/metals-acids",
    accentBg: "from-violet-500 to-purple-600",
    accentColor: "#7c3aed",
    subject: "Chemistry",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Cell Division",
    description: "Watch mitosis unfold step by step through animated microscope visuals.",
    icon: Microscope,
    path: "/experiment/cell-division",
    accentBg: "from-green-500 to-emerald-700",
    accentColor: "#166534",
    subject: "Biology",
    difficulty: "Hard",
    available: true,
  },
  {
    title: "Photosynthesis & Starch Production",
    description: "Destarch two plants, expose one to light and one to darkness, then run the iodine test.",
    icon: Sun,
    path: "/experiment/photosynthesis",
    accentBg: "from-emerald-500 to-green-700",
    accentColor: "#15803d",
    subject: "Biology",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Effects of Concentration on Osmosis",
    description: "Place potato strips in four NaCl solutions; plot mass change to find isotonic point.",
    icon: Droplets,
    path: "/experiment/osmosis",
    accentBg: "from-cyan-500 to-blue-600",
    accentColor: "#0369a1",
    subject: "Biology",
    difficulty: "Medium",
    available: true,
  },
  {
    title: "Test for Starch in Leaves",
    description: "Boil, decolorise with ethanol, rinse, then apply iodine — watch starch reveal itself.",
    icon: Leaf,
    path: "/experiment/starch",
    accentBg: "from-green-600 to-teal-700",
    accentColor: "#15803d",
    subject: "Biology",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Soil Texture Test",
    description: "Add soil to a jar, shake with water, and watch sand, silt, and clay settle into layers.",
    icon: Layers,
    path: "/experiment/soil-texture",
    accentBg: "from-amber-500 to-orange-600",
    accentColor: "#b45309",
    subject: "Agriculture",
    difficulty: "Easy",
    available: true,
  },
  {
    title: "Plant Growth Factors",
    description: "Investigate how light, water, and soil nutrients affect plant growth rates.",
    icon: Leaf,
    path: "#",
    accentBg: "from-lime-500 to-green-600",
    accentColor: "#3f6212",
    subject: "Agriculture",
    difficulty: "Easy",
    available: false,
  },
];

const SUBJECTS = ["All", "Physics", "Chemistry", "Biology", "Agriculture"];

const DIFF_STYLES: Record<string, string> = {
  Easy:   "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Medium: "bg-amber-500/10   text-amber-700   dark:text-amber-400",
  Hard:   "bg-red-500/10     text-red-700     dark:text-red-400",
};

/* -- Experiment card ---------------------------------------------------- */
function ExperimentCard({ exp, index }: { exp: typeof ALL_EXPERIMENTS[0]; index: number }) {
  const navigate = useNavigate();
  const locked = !exp.available;
  const Icon = exp.icon;

  const handleClick = () => {
    if (!locked) navigate(exp.path);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.04 * index }}
      onClick={handleClick}
      className={`group flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-300 h-full
        ${locked
          ? "border-border opacity-60 cursor-not-allowed"
          : "border-border hover:border-primary/30 hover:shadow-xl hover:shadow-primary/8 hover:-translate-y-1 cursor-pointer"
        }`}
    >
      {/* Header (Image or Gradient) */}
      <div className={`relative h-28 flex items-center justify-center overflow-hidden`}>
        {exp.thumbnail ? (
          <>
            <img 
              src={exp.thumbnail} 
              alt={exp.title} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-black/20" />
          </>
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${exp.accentBg}`} />
        )}
        
        <div className="relative w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm z-10">
          <Icon className="w-6 h-6 text-white" />
        </div>
        {locked && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-black/20 text-white text-[10px] font-semibold backdrop-blur-sm z-10">
            <Lock className="w-2.5 h-2.5" /> Coming Soon
          </div>
        )}
        <div className="absolute bottom-2 left-3 z-10">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border bg-white/90 ${DIFF_STYLES[exp.difficulty]} border-transparent`}>
            {exp.difficulty}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: exp.accentColor }}>
          {exp.subject}
        </span>
        <h3 className="text-sm font-bold font-heading text-foreground group-hover:text-primary transition-colors leading-snug">
          {exp.title}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed flex-1">{exp.description}</p>
        {!locked && (
          <div className="flex items-center gap-1 text-xs font-semibold text-primary pt-2 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
            Open Lab <ArrowRight className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* -- Page --------------------------------------------------------------- */
export default function Experiments() {
  const [activeSubject, setActiveSubject] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("Virtual Lab");
    setSubtitle("Interactive MSCE Science Experiments");
  }, [setTitle, setSubtitle]);

  const filtered = ALL_EXPERIMENTS.filter((exp) => {
    const matchesSubject = activeSubject === "All" || exp.subject === activeSubject;
    const matchesSearch = 
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const availableCount = ALL_EXPERIMENTS.filter((e) => e.available).length;

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">

        {/* -- Hero Banner -- */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-primary/5 backdrop-blur-md rounded-2xl border border-primary/10 p-6 lg:p-8 flex flex-col md:flex-row items-center gap-8"
        >
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <Zap size={14} /> Interactive Science
            </div>
            <h1 className="font-heading font-bold text-3xl lg:text-4xl text-foreground">
              Virtual Science Lab
            </h1>
            <p className="text-muted-foreground text-sm lg:text-base max-w-lg leading-relaxed">
              Explore complex scientific concepts through high-fidelity virtual simulations.
              Safe, interactive, and aligned with your MSCE syllabus.
            </p>
            <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start pt-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground bg-card px-3 py-2 rounded-lg border border-border shadow-sm">
                <Beaker size={14} className="text-primary" /> {availableCount} Labs Open
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground bg-card px-3 py-2 rounded-lg border border-border shadow-sm">
                <FlaskConical size={14} className="text-primary" /> Physics · Chem · Bio · Agri
              </div>
            </div>
          </div>

          <div className="w-44 h-44 lg:w-52 lg:h-52 shrink-0 flex items-center justify-center bg-primary/5 rounded-full border border-primary/10 relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full animate-pulse" />
            <ExperimentsIcon size={140} active />
          </div>
        </motion.div>

        {/* -- Filter & Search Bar -- */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                onClick={() => setActiveSubject(s)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeSubject === s
                    ? "bg-primary text-white shadow-sm"
                    : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search experiments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 h-10 rounded-xl bg-card border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm"
            />
          </div>
        </div>

        {/* -- Cards grid -- */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((exp, i) => (
              <ExperimentCard key={exp.title} exp={exp} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-3 bg-card/30 rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold font-heading">No experiments found</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              We couldn't find any experiments matching "{searchQuery}". Try a different term or subject.
            </p>
            <button 
              onClick={() => { setSearchQuery(""); setActiveSubject("All"); }}
              className="text-primary text-sm font-semibold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}

    </div>
  );
}
