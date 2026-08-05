import { Link } from "react-router-dom";
import { Play, Star, Plus } from "lucide-react";
import heroImg from "@/assets/hero-student.png";
import SubjectIcon from "@/assets/customIcons/SubjectIcon";

const stats = [
  { value: "10K+", label: "Students" },
  { value: "4",    label: "Subjects" },
  { value: "85%",  label: "Pass Rate" },
];

const avatarColors = ["bg-primary", "bg-accent", "bg-blue-400", "bg-purple-400"];
const avatarLetters = ["C", "A", "M", "T"];

const Hero = () => (
  <section className="overflow-hidden relative" style={{ background: "#d4f0e2" }}>

    {/* -- Decorative blob geometries (brand image style) -- */}
    {/* Large blob — top-left */}
    <svg
      aria-hidden="true"
      className="absolute -top-24 -left-28 w-[380px] h-[340px] opacity-50 pointer-events-none"
      viewBox="0 0 380 340" fill="none"
    >
      <ellipse cx="160" cy="160" rx="160" ry="145" fill="#a8dfc0" />
    </svg>

    {/* Large blob — bottom-right */}
    <svg
      aria-hidden="true"
      className="absolute -bottom-20 -right-20 w-[320px] h-[300px] opacity-45 pointer-events-none"
      viewBox="0 0 320 300" fill="none"
    >
      <ellipse cx="150" cy="150" rx="150" ry="135" fill="#a8dfc0" />
    </svg>

    {/* Medium blob — top-right area */}
    <svg
      aria-hidden="true"
      className="absolute top-8 right-[38%] w-[110px] h-[100px] opacity-40 pointer-events-none"
      viewBox="0 0 110 100" fill="none"
    >
      <ellipse cx="55" cy="50" rx="55" ry="50" fill="#b6e4c8" />
    </svg>

    {/* Small dot cluster — mid-left */}
    <svg
      aria-hidden="true"
      className="absolute top-[42%] left-8 w-[60px] h-[60px] opacity-55 pointer-events-none"
      viewBox="0 0 60 60" fill="none"
    >
      <circle cx="12" cy="30" r="7" fill="#7ecba0" />
      <circle cx="35" cy="14" r="5" fill="#7ecba0" />
      <circle cx="50" cy="42" r="4" fill="#7ecba0" />
    </svg>

    {/* Small dot — upper-mid */}
    <svg
      aria-hidden="true"
      className="absolute top-14 left-[44%] w-[14px] h-[14px] opacity-60 pointer-events-none"
      viewBox="0 0 14 14" fill="none"
    >
      <circle cx="7" cy="7" r="7" fill="#7ecba0" />
    </svg>

    {/* Tiny dot — lower-left area */}
    <svg
      aria-hidden="true"
      className="absolute bottom-24 left-[28%] w-[10px] h-[10px] opacity-50 pointer-events-none"
      viewBox="0 0 10 10" fill="none"
    >
      <circle cx="5" cy="5" r="5" fill="#7ecba0" />
    </svg>

    {/* Small blob — bottom-center-left */}
    <svg
      aria-hidden="true"
      className="absolute bottom-6 left-[18%] w-[80px] h-[70px] opacity-35 pointer-events-none"
      viewBox="0 0 80 70" fill="none"
    >
      <ellipse cx="40" cy="35" rx="40" ry="35" fill="#a8dfc0" />
    </svg>

    <div className="container relative z-10 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center py-14 lg:py-20">

      {/* -- Left: copy -- */}
      <div className="space-y-7 max-w-xl">

        {/* Headline */}
        <h1 className="text-4xl md:text-5xl lg:text-[3.1rem] leading-[1.18] font-extrabold tracking-tight text-gray-900">
          Get Back on Track with Your Education — Study Smarter with{" "}
          <span
            className="inline-flex items-center bg-primary text-white px-5 py-1.5 rounded-full font-extrabold"
            style={{ boxShadow: "0 4px 18px 0 rgba(22,160,100,0.25)" }}
          >
            Ophunzila
          </span>
        </h1>

        {/* Sub */}
        <p className="text-muted-foreground text-[0.97rem] leading-relaxed max-w-md">
          Structured lessons in English &amp; Chichewa, an AI tutor, and practice quizzes — everything you need to pass your MSCE exams.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 bg-primary text-white text-sm font-bold px-7 py-3.5 rounded-full hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
          >
            Get Started
          </Link>

          <button className="inline-flex items-center gap-3 text-sm font-semibold text-foreground hover:text-primary transition-colors group">
            <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
              <Play size={14} className="text-primary translate-x-px" fill="currentColor" />
            </span>
            Watch Video
          </button>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-0 pt-1">
          {stats.map((s, i) => (
            <div key={s.label} className="flex items-center">
              <div className={i > 0 ? "pl-7" : ""}>
                <p className="text-[1.65rem] font-extrabold text-gray-900 leading-none">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </div>
              {i < stats.length - 1 && (
                <span className="ml-7 w-px h-8 bg-gray-200 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* -- Right: image + floating cards -- */}
      <div className="relative flex justify-center lg:justify-end">

        {/* - Floating card: app icon (top-left) - */}
        <div className="absolute top-6 left-4 bg-white rounded-2xl shadow-lg shadow-black/8 p-3 z-20">
          <div className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center"
            style={{ background: "conic-gradient(from 0deg, #16a064, #f59e0b, #3b82f6, #a855f7, #16a064)" }}
          >
            <div className="w-6 h-6 bg-white rounded-full" />
          </div>
        </div>

        {/* - Decorative circle: top-right - */}
        <div className="absolute top-4 right-6 w-14 h-14 bg-primary/30 rounded-full z-20" />

        {/* - Floating card: top student (mid-right) - */}
        <div className="absolute top-[34%] -right-2 lg:right-0 bg-white rounded-2xl shadow-lg shadow-black/8 px-3.5 py-3 z-20 min-w-[148px] hidden sm:block">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              CB
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900 leading-tight">Chisomo Banda</p>
              <p className="text-[10px] text-muted-foreground">Top Student · Form 4</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={11} className="text-amber-400 fill-amber-400" />
            ))}
          </div>
        </div>

        {/* - Floating card: enrolled students (bottom-left) - */}
        <div className="absolute bottom-10 left-2 bg-white rounded-2xl shadow-lg shadow-black/8 px-3.5 py-3 z-20">
          <div className="flex items-center mb-1.5">
            {avatarColors.map((color, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full ${color} border-2 border-white flex items-center justify-center text-white text-xs font-bold ${i > 0 ? "-ml-2" : ""}`}
              >
                {avatarLetters[i]}
              </div>
            ))}
            <div className="w-8 h-8 rounded-full bg-primary border-2 border-white -ml-2 flex items-center justify-center z-10">
              <Plus size={12} className="text-white" strokeWidth={2.5} />
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground font-medium">+500 students enrolled</p>
        </div>

        {/* - Floating card: subject icon (bottom-right) - */}
        <div className="absolute bottom-10 right-2 lg:right-4 bg-white rounded-2xl shadow-lg shadow-black/8 p-2.5 z-20">
          <div className="w-14 h-14">
            <SubjectIcon glow />
          </div>
        </div>

        {/* Person image with silhouette-matched background */}
        <div className="relative z-10 h-[370px] sm:h-[420px] lg:h-[460px]">
          {/* Background masked to image shape */}
          <div
            className="absolute inset-0"
            style={{
              background: "hsl(180 55% 78% / 0.55)",
              maskImage: `url(${heroImg})`,
              WebkitMaskImage: `url(${heroImg})`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          />
          <img
            src={heroImg}
            alt="MSCE student studying with confidence"
            className="relative h-full w-auto object-contain"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
