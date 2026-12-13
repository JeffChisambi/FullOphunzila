import DiscussionGroupsIcon from "@/assets/customIcons/DiscussionGroupsIcon";
import ShareResourcesIcon from "@/assets/customIcons/ShareResourcesIcon";
import AskQuestionsIcon from "@/assets/customIcons/AskQuestionsIcon";
import LearnWithOthersIcon from "@/assets/customIcons/LearnWithOthersIcon";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import { COMMUNITY_3D } from "@/assets/generated/heroAssets";

const items = [
  { Icon: DiscussionGroupsIcon, text: "Join discussion groups" },
  { Icon: ShareResourcesIcon,   text: "Share resources" },
  { Icon: AskQuestionsIcon,     text: "Ask questions" },
  { Icon: LearnWithOthersIcon,  text: "Learn with others on the same journey" },
];

const Community = () => (
  <section className="relative py-20 overflow-hidden" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-right */}
    <svg aria-hidden="true" className="absolute -top-18 -right-18 w-[240px] h-[220px] opacity-40 pointer-events-none" viewBox="0 0 240 220" fill="none">
      <ellipse cx="120" cy="110" rx="120" ry="110" fill="#a8dfc0" />
    </svg>
    {/* Dot cluster — bottom-left */}
    <svg aria-hidden="true" className="absolute bottom-10 left-8 w-[54px] h-[54px] opacity-48 pointer-events-none" viewBox="0 0 54 54" fill="none">
      <circle cx="10" cy="27" r="6" fill="#7ecba0" />
      <circle cx="30" cy="11" r="4.5" fill="#7ecba0" />
      <circle cx="46" cy="40" r="3.5" fill="#7ecba0" />
    </svg>
    {/* Tiny dot — upper-center */}
    <svg aria-hidden="true" className="absolute top-10 left-[44%] w-[10px] h-[10px] opacity-55 pointer-events-none" viewBox="0 0 10 10" fill="none">
      <circle cx="5" cy="5" r="5" fill="#7ecba0" />
    </svg>

    <div className="container grid lg:grid-cols-2 gap-12 items-center">
      {/* Left: Community chat card */}
      <AnimatedContent className="order-2 lg:order-1" direction="horizontal" reverse distance={50}>
      <div className="glass-strong rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />
        
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-xl text-gray-900">Community Chat</h3>
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                <img src={`https://i.pravatar.cc/100?u=${i + 10}`} alt="user" className="w-full h-full object-cover" />
              </div>
            ))}
            <div className="w-7 h-7 rounded-full border-2 border-white bg-primary text-white flex items-center justify-center text-[8px] font-bold">+12</div>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { name: "Chisomo", msg: "Has anyone finished the Biology chapter on cells?", color: "bg-primary/10 text-primary", align: "start", delay: "0s" },
            { name: "Grace",   msg: "Yes! The AI tutor explained it really well in Chichewa 🙌", color: "bg-blue-50 text-blue-600", align: "end", delay: "0.2s" },
            { name: "Blessings", msg: "I just passed my first quiz! Feeling motivated.", color: "bg-green-50 text-green-600", align: "start", delay: "0.4s" },
          ].map((c, i) => (
            <div 
              key={c.name} 
              className={`flex flex-col ${c.align === 'end' ? 'items-end' : 'items-start'} gap-1.5 animate-fade-up`}
              style={{ animationDelay: c.delay }}
            >
              <div className="flex items-center gap-2">
                {c.align === 'start' && <div className={`w-6 h-6 rounded-full ${c.color} flex items-center justify-center text-[10px] font-black`}>{c.name[0]}</div>}
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{c.name}</span>
                {c.align === 'end' && <div className={`w-6 h-6 rounded-full ${c.color} flex items-center justify-center text-[10px] font-black`}>{c.name[0]}</div>}
              </div>
              <div className={`${c.align === 'end' ? 'bg-primary text-white rounded-tr-none' : 'bg-gray-50 text-gray-700 rounded-tl-none'} px-4 py-2.5 rounded-2xl shadow-sm text-sm max-w-[85%] relative`}>
                <p className="leading-relaxed">{c.msg}</p>
                <div className={`absolute top-0 ${c.align === 'end' ? '-right-1.5 w-3 h-3 bg-primary clip-path-bubble-right' : '-left-1.5 w-3 h-3 bg-gray-50 clip-path-bubble-left'}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center gap-3 border border-gray-100 group-hover:border-primary/30 transition-colors cursor-text">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-gray-400">Join the discussion...</span>
          </div>
        </div>
      </div>
      </AnimatedContent>

      {/* Right: copy + icon grid */}
      <div className="order-1 lg:order-2 space-y-8">
        <AnimatedContent distance={30}>
          <img
            src={COMMUNITY_3D}
            alt="3D group of students learning together"
            className="h-40 md:h-48 w-auto object-contain render-fade drop-shadow-2xl rb-float mx-auto lg:mx-0"
            loading="lazy"
            decoding="async"
          />
        </AnimatedContent>
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="You're Not Learning Alone" />
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {items.map((f, i) => (
            <AnimatedContent key={f.text} distance={40} delay={i * 0.1}>
              <SpotlightCard
                className="glass glass-hover rounded-2xl p-4 group h-full"
                innerClassName="flex flex-col items-center text-center gap-3"
              >
                <div className="w-16 h-16 group-hover:scale-110 transition-transform duration-300">
                  <f.Icon glow />
                </div>
                <span className="text-sm font-medium text-foreground leading-snug">{f.text}</span>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Community;
