import { TrendingUp, Target, BookCheck, Award } from "lucide-react";
import { PROGRESS_3D } from "@/assets/generated/heroAssets";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";
import CountUp from "@/components/reactbits/CountUp";

interface Metric {
  icon: typeof BookCheck;
  to: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  display?: string;
  label: string;
}

const metrics: Metric[] = [
  { icon: BookCheck,  to: 85,    suffix: "%", label: "Learners complete at least one course" },
  { icon: TrendingUp, to: 30,    suffix: "%", label: "Average quiz score improvement" },
  { icon: Target,     to: 1200,  suffix: "+", separator: ",", label: "Lessons completed weekly" },
  { icon: Award,      to: 0, display: "24/7", label: "AI tutor availability" },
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
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="See Your Growth Every Day" />
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          <BlurText text="Track completed lessons, monitor quiz scores, identify weak areas, and improve consistently." delay={0.2} stagger={0.02} />
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Left: large 3D analytics render */}
        <AnimatedContent direction="horizontal" reverse distance={50}>
          <div className="flex justify-center">
            <img
              src={PROGRESS_3D}
              alt="3D analytics dashboard showing progress and achievements"
              className="h-56 md:h-72 w-auto object-contain render-fade drop-shadow-2xl rb-float"
              loading="lazy"
              decoding="async"
            />
          </div>
        </AnimatedContent>

        {/* Right: metric cards */}
        <div className="grid sm:grid-cols-2 gap-6">
          {metrics.map((m, i) => (
            <AnimatedContent key={m.label} distance={40} delay={i * 0.1}>
              <SpotlightCard
                className="glass glass-hover rounded-2xl p-6 group h-full"
                innerClassName="text-center"
              >
                <m.icon className="w-8 h-8 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-3xl font-bold text-foreground">
                  {m.display ? (
                    m.display
                  ) : (
                    <CountUp
                      to={m.to}
                      prefix={m.prefix}
                      suffix={m.suffix}
                      separator={m.separator}
                      delay={i * 0.1}
                      duration={1.8}
                    />
                  )}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{m.label}</p>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Progress;
