import { FileText, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SplitText from "@/components/reactbits/SplitText";

const MockExams = () => (
  <section className="relative py-20 overflow-hidden" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-left */}
    <svg aria-hidden="true" className="absolute -top-12 -left-14 w-[190px] h-[175px] opacity-40 pointer-events-none" viewBox="0 0 190 175" fill="none">
      <ellipse cx="95" cy="87" rx="95" ry="87" fill="#a8dfc0" />
    </svg>
    {/* Tiny dot — right */}
    <svg aria-hidden="true" className="absolute top-20 right-[22%] w-[10px] h-[10px] opacity-55 pointer-events-none" viewBox="0 0 10 10" fill="none">
      <circle cx="5" cy="5" r="5" fill="#7ecba0" />
    </svg>
    {/* Blob — bottom-right */}
    <svg aria-hidden="true" className="absolute -bottom-12 -right-12 w-[160px] h-[150px] opacity-35 pointer-events-none" viewBox="0 0 160 150" fill="none">
      <ellipse cx="80" cy="75" rx="80" ry="75" fill="#b6e4c8" />
    </svg>

    <div className="glow-blob" style={{ width: 360, height: 360, top: -80, left: "50%", transform: "translateX(-50%)", background: "rgba(22,160,100,0.14)" }} />
    <div className="container max-w-3xl relative z-10">
     <AnimatedContent distance={30}>
      <div className="glass-strong rounded-[2rem] px-6 py-12 sm:px-12 text-center space-y-8">
      <AnimatedContent distance={24}>
        <span className="inline-block px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-semibold uppercase tracking-wider">Coming Soon</span>
      </AnimatedContent>
      <h2 className="text-3xl md:text-4xl font-bold">
        <SplitText text="Prepare for MSCE with Confidence" />
      </h2>
      <p className="text-muted-foreground text-lg">Practice with exam-style questions based on past MSCE papers.</p>
      <div className="flex flex-wrap justify-center gap-6">
        {[
          { icon: FileText, text: "Real exam formats" },
          { icon: Clock, text: "Timed tests" },
          { icon: Zap, text: "Instant feedback" },
        ].map((f, i) => (
          <AnimatedContent key={f.text} distance={24} delay={i * 0.1}>
            <div className="flex items-center gap-2 text-foreground">
              <f.icon className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">{f.text}</span>
            </div>
          </AnimatedContent>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">👉 Know exactly where you stand before the real exam.</p>
      <Button variant="outline" disabled>Notify Me When Available</Button>
      </div>
     </AnimatedContent>
    </div>
  </section>
);

export default MockExams;
