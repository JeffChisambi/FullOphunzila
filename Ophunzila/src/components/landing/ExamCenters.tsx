import { MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import RealExamVenuesIcon      from "@/assets/customIcons/RealExamVenuesIcon";
import OfficiallyRecognizedIcon from "@/assets/customIcons/OfficiallyRecognizedIcon";
import SupervisedSecureIcon     from "@/assets/customIcons/SupervisedSecureIcon";
import CentersNearYouIcon       from "@/assets/customIcons/CentersNearYouIcon";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import GradientText from "@/components/reactbits/GradientText";
import { EXAM_3D } from "@/assets/generated/heroAssets";

const benefits = [
  {
    Icon: RealExamVenuesIcon,
    title: "Real Exam Venues",
    desc: "Sit your MSCE exams at accredited physical centers across Malawi — Lilongwe, Blantyre, Mzuzu, and more.",
  },
  {
    Icon: OfficiallyRecognizedIcon,
    title: "Officially Recognized",
    desc: "Your results count. Exams follow the Malawi National Examinations Board (MANEB) format and standards.",
  },
  {
    Icon: SupervisedSecureIcon,
    title: "Supervised & Secure",
    desc: "Professional invigilation ensures your certificate carries full credibility with employers and institutions.",
  },
  {
    Icon: CentersNearYouIcon,
    title: "Centers Near You",
    desc: "We're expanding exam locations so you never have to travel far. Find a center in your district.",
  },
];

const ExamCenters = () => (
  <section className="relative py-20 overflow-hidden" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-right */}
    <svg aria-hidden="true" className="absolute -top-20 -right-24 w-[280px] h-[260px] opacity-45 pointer-events-none" viewBox="0 0 280 260" fill="none">
      <ellipse cx="140" cy="130" rx="140" ry="130" fill="#a8dfc0" />
    </svg>
    {/* Small dots — bottom-left */}
    <svg aria-hidden="true" className="absolute bottom-10 left-12 w-[52px] h-[52px] opacity-50 pointer-events-none" viewBox="0 0 52 52" fill="none">
      <circle cx="10" cy="26" r="6" fill="#7ecba0" />
      <circle cx="30" cy="10" r="4.5" fill="#7ecba0" />
      <circle cx="44" cy="38" r="3.5" fill="#7ecba0" />
    </svg>
    {/* Tiny dot — top-center */}
    <svg aria-hidden="true" className="absolute top-12 left-[52%] w-[12px] h-[12px] opacity-55 pointer-events-none" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="6" fill="#7ecba0" />
    </svg>

    <div className="container relative max-w-6xl space-y-12">
      {/* Badge + Heading */}
      <AnimatedContent distance={30}>
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide uppercase">
            <MapPin className="w-4 h-4" />
            What Makes Us Different
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground leading-tight">
            Learn Online. <GradientText className="font-bold">Sit Your Exams in Person.</GradientText>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We don't just prepare you — we take you all the way. After completing your courses online, walk into one of our <strong className="text-foreground">physical exam centers</strong> and write your MSCE exams for real.
          </p>
        </div>
      </AnimatedContent>

      {/* 3D achievement render */}
      <AnimatedContent distance={30}>
        <div className="flex justify-center">
          <img
            src={EXAM_3D}
            alt="MSCE certificate, exam center and graduation cap"
            className="h-52 md:h-64 w-auto object-contain render-fade drop-shadow-2xl rb-float"
            loading="lazy"
            decoding="async"
          />
        </div>
      </AnimatedContent>

      {/* Benefit cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {benefits.map((b, i) => (
          <AnimatedContent key={b.title} distance={40} delay={i * 0.1}>
            <SpotlightCard
              className="group glass glass-hover rounded-2xl p-6 h-full"
              innerClassName="flex flex-col items-center text-center space-y-4"
            >
              {/* Illustrated icon */}
              <div className="w-20 h-20 group-hover:scale-110 transition-transform duration-300 shrink-0">
                <b.Icon glow />
              </div>
              <h3 className="text-lg font-semibold text-foreground">{b.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>

      {/* CTA banner */}
      <AnimatedContent distance={30}>
      <div className="rounded-2xl bg-primary p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-primary-foreground shadow-lg">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl md:text-2xl font-bold">Ready to earn your MSCE certificate?</h3>
          <p className="text-primary-foreground/80 text-sm md:text-base">
            Start learning today and register for an exam sitting when you're ready.
          </p>
        </div>
        <Button size="lg" className="bg-white text-primary font-semibold hover:bg-white/90 shadow-md shrink-0 gap-2">
          Find an Exam Center
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
      </AnimatedContent>
    </div>
  </section>
);

export default ExamCenters;
