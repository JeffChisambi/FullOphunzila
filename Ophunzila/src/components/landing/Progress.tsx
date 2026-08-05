import { TrendingUp, Target, BookCheck, Award } from "lucide-react";
import QuizzesProgressIcon from "@/assets/customIcons/QuizzesProgressIcon";

const metrics = [
  { icon: BookCheck, value: "85%",   label: "Learners complete at least one course" },
  { icon: TrendingUp, value: "30%",  label: "Average quiz score improvement" },
  { icon: Target, value: "1,200+",   label: "Lessons completed weekly" },
  { icon: Award, value: "24/7",      label: "AI tutor availability" },
];

const Progress = () => (
  <section className="relative py-20 overflow-hidden" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-right */}
    <svg aria-hidden="true" className="absolute -top-16 -right-16 w-[230px] h-[210px] opacity-42 pointer-events-none" viewBox="0 0 230 210" fill="none">
      <ellipse cx="115" cy="105" rx="115" ry="105" fill="#a8dfc0" />
    </svg>
    {/* Dot cluster — bottom-left */}
    <svg aria-hidden="true" className="absolute bottom-8 left-10 w-[50px] h-[50px] opacity-50 pointer-events-none" viewBox="0 0 50 50" fill="none">
      <circle cx="9" cy="25" r="6" fill="#7ecba0" />
      <circle cx="28" cy="10" r="4.5" fill="#7ecba0" />
      <circle cx="42" cy="37" r="3.5" fill="#7ecba0" />
    </svg>

    <div className="container space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl md:text-4xl font-bold">See Your Growth Every Day</h2>
        <p className="text-muted-foreground max-w-lg mx-auto">Track completed lessons, monitor quiz scores, identify weak areas, and improve consistently.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Left: large QuizzesProgressIcon illustration */}
        <div className="flex justify-center">
          <div className="w-48 h-48 drop-shadow-2xl">
            <QuizzesProgressIcon glow />
          </div>
        </div>

        {/* Right: metric cards */}
        <div className="grid sm:grid-cols-2 gap-6">
          {metrics.map((m) => (
            <div key={m.label} className="bg-card rounded-2xl border p-6 text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
              <m.icon className="w-8 h-8 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-3xl font-bold text-foreground">{m.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Progress;
