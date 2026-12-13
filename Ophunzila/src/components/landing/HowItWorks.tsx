import SubjectIcon from "@/assets/customIcons/SubjectIcon";
import VideosNotesIcon from "@/assets/customIcons/VideosNotesIcon";
import AITutorIcon from "@/assets/customIcons/AITutorIcon";
import QuizzesProgressIcon from "@/assets/customIcons/QuizzesProgressIcon";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";

const steps = [
  {
    Icon: SubjectIcon,
    title: "Choose a Subject",
    desc: "Pick from MSCE-aligned courses like Mathematics, English, Biology, and more.",
  },
  {
    Icon: VideosNotesIcon,
    title: "Learn with Videos & Notes",
    desc: "Watch simple YouTube lessons and read easy-to-understand notes.",
  },
  {
    Icon: AITutorIcon,
    title: "Ask the AI Tutor",
    desc: "Stuck? Ask questions and get explanations in English or Chichewa.",
  },
  {
    Icon: QuizzesProgressIcon,
    title: "Take Quizzes & Track Progress",
    desc: "Test your understanding and see how you improve over time.",
  },
];

const HowItWorks = () => (
  <section className="relative py-20 overflow-hidden" id="how-it-works" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-left */}
    <svg aria-hidden="true" className="absolute -top-14 -left-16 w-[200px] h-[180px] opacity-40 pointer-events-none" viewBox="0 0 200 180" fill="none">
      <ellipse cx="100" cy="90" rx="100" ry="90" fill="#a8dfc0" />
    </svg>
    {/* Dot cluster — bottom-right */}
    <svg aria-hidden="true" className="absolute bottom-12 right-16 w-[56px] h-[56px] opacity-50 pointer-events-none" viewBox="0 0 56 56" fill="none">
      <circle cx="10" cy="28" r="6.5" fill="#7ecba0" />
      <circle cx="32" cy="12" r="5" fill="#7ecba0" />
      <circle cx="48" cy="42" r="4" fill="#7ecba0" />
    </svg>
    {/* Tiny dot — mid */}
    <svg aria-hidden="true" className="absolute top-10 right-[40%] w-[9px] h-[9px] opacity-50 pointer-events-none" viewBox="0 0 9 9" fill="none">
      <circle cx="4.5" cy="4.5" r="4.5" fill="#7ecba0" />
    </svg>

    <div className="container space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="Simple Steps to Start Learning" />
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          <BlurText text="Get started in minutes — no complicated setup required." delay={0.2} stagger={0.03} />
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((s, i) => (
          <AnimatedContent key={s.title} distance={45} delay={i * 0.12}>
            <SpotlightCard
              className="relative glass glass-hover rounded-2xl p-6 group h-full"
              innerClassName="flex flex-col items-center text-center"
            >
              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold z-20 shadow-md">
                {i + 1}
              </span>
              {/* Custom icon illustration */}
              <div className="w-24 h-24 mb-5 mt-1 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <s.Icon glow />
              </div>
              <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
