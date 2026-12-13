import { MessageCircle } from "lucide-react";
import TranslateLessonsIcon from "@/assets/customIcons/TranslateLessonsIcon";
import AnswerAnytimeIcon from "@/assets/customIcons/AnswerAnytimeIcon";
import GiveExamplesIcon from "@/assets/customIcons/GiveExamplesIcon";
import AITutorIcon from "@/assets/customIcons/AITutorIcon";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SplitText from "@/components/reactbits/SplitText";
import { AI_TUTOR_3D } from "@/assets/generated/heroAssets";

const features = [
  { icon: TranslateLessonsIcon, text: "Translate lessons into simple language" },
  { icon: AnswerAnytimeIcon,    text: "Answer your questions anytime" },
  { icon: GiveExamplesIcon,     text: "Give examples until you understand" },
];

const AIFeature = () => (
  <section className="relative py-20 overflow-hidden" style={{ background: "#d4f0e2" }}>
    {/* Blob — bottom-left */}
    <svg aria-hidden="true" className="absolute -bottom-20 -left-20 w-[260px] h-[240px] opacity-40 pointer-events-none" viewBox="0 0 260 240" fill="none">
      <ellipse cx="130" cy="120" rx="130" ry="120" fill="#a8dfc0" />
    </svg>
    {/* Small blob — top-right */}
    <svg aria-hidden="true" className="absolute top-0 -right-10 w-[140px] h-[130px] opacity-35 pointer-events-none" viewBox="0 0 140 130" fill="none">
      <ellipse cx="70" cy="65" rx="70" ry="65" fill="#b6e4c8" />
    </svg>
    {/* Dot — upper-left */}
    <svg aria-hidden="true" className="absolute top-14 left-[35%] w-[11px] h-[11px] opacity-60 pointer-events-none" viewBox="0 0 11 11" fill="none">
      <circle cx="5.5" cy="5.5" r="5.5" fill="#7ecba0" />
    </svg>

    <div className="container grid lg:grid-cols-2 gap-12 items-center">
      {/* Left: copy + feature list */}
      <div className="space-y-6">
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="A Tutor That Never Gets Tired" />
        </h2>
        <p className="text-muted-foreground text-lg">Our AI assistant helps you:</p>
        <ul className="space-y-4">
          {/* First item uses the custom AITutorIcon inline */}
          <AnimatedContent direction="horizontal" reverse distance={30}>
            <li className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <div className="w-7 h-7">
                  <AITutorIcon glow={false} />
                </div>
              </div>
              <span className="text-foreground">Explain difficult topics step-by-step</span>
            </li>
          </AnimatedContent>
          {features.map((f, i) => (
            <AnimatedContent key={f.text} direction="horizontal" reverse distance={30} delay={(i + 1) * 0.1}>
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <div className="w-7 h-7">
                    <f.icon glow={false} />
                  </div>
                </div>
                <span className="text-foreground">{f.text}</span>
              </li>
            </AnimatedContent>
          ))}
        </ul>
        <p className="text-sm font-medium text-accent">👉 It's like having a teacher with you 24/7.</p>
      </div>

      {/* Right: AI Tutor illustration + chat card */}
      <AnimatedContent className="space-y-8" distance={45} delay={0.15}>
        {/* Large 3D AI tutor render */}
        <div className="flex justify-center">
          <img
            src={AI_TUTOR_3D}
            alt="Friendly 3D AI tutor assistant"
            className="h-44 md:h-52 w-auto object-contain render-fade drop-shadow-2xl rb-float"
            loading="lazy"
            decoding="async"
          />
        </div>

        {/* Chat demo card */}
        <div className="glass-strong rounded-[2rem] p-6 sm:p-8 space-y-6 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />

          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-primary shadow-inner flex items-center justify-center shrink-0">
                <div className="w-7 h-7">
                  <AITutorIcon glow={false} />
                </div>
              </div>
              <div>
                <p className="font-bold text-gray-900 leading-none">AI Tutor</p>
                <p className="text-[10px] text-primary font-semibold uppercase tracking-wider mt-1">Online Now</p>
              </div>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-gray-300" />)}
            </div>
          </div>

          <div className="space-y-6">
            {/* Student Message */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">You</span>
              </div>
              <div className="bg-primary text-white px-5 py-3 rounded-2xl rounded-tr-none shadow-md max-w-[85%] relative group">
                <p className="text-sm leading-relaxed">"Can you explain photosynthesis in Chichewa?"</p>
                <div className="absolute top-0 -right-2 w-4 h-4 bg-primary clip-path-bubble-right" />
              </div>
            </div>

            {/* AI Tutor Response */}
            <div className="flex flex-col items-start gap-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-primary uppercase tracking-tight">AI Tutor</span>
              </div>
              <div className="bg-white border border-gray-100 px-5 py-4 rounded-2xl rounded-tl-none shadow-sm max-w-[90%] relative">
                <p className="text-sm text-gray-800 leading-relaxed">
                  <span className="font-semibold text-primary block mb-1">Eya! Kaya:</span>
                  Photosynthesis ndi njira imene zomera zimagwiritsa ntchito dzuwa kuti zipange chakudya. Zomera zimagwiritsa ntchito kuwala kwa dzuwa, madzi ndi mpweya wa carbon dioxide kuti zipange sugar ndi oxygen...
                </p>
                <div className="absolute top-0 -left-2 w-4 h-4 bg-white border-l border-t border-gray-100 clip-path-bubble-left" />
              </div>
            </div>
          </div>

          {/* Fake Input Area */}
          <div className="pt-4 flex gap-3">
            <div className="flex-1 bg-gray-50 border border-gray-100 rounded-full px-4 py-2 text-xs text-gray-400 flex items-center">
              Type your question here...
            </div>
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white shadow-lg">
              <MessageCircle size={16} />
            </div>
          </div>
        </div>
      </AnimatedContent>
    </div>
  </section>
);

export default AIFeature;
