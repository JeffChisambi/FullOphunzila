import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, X, CheckCircle2, ChevronRight } from "lucide-react";
import studentPointingImg from "@/assets/hero-student-pointing.png";

const Hero = () => {
  const [videoOpen, setVideoOpen] = useState(false);

  const scrollToNext = () => {
    const el = document.getElementById("how-it-works") || document.getElementById("pricing");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#faf8f5] text-[#0f3d2e] pt-8 pb-16 lg:pt-14 lg:pb-24 selection:bg-[#fed7aa] selection:text-[#0f3d2e]">
      {/* ── Background Subtle Halftones & Decorative Floating Doodles ── */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Soft pastel ambient background blobs */}
        <div className="absolute top-10 left-8 w-72 h-72 rounded-full bg-emerald-100/40 blur-3xl" />
        <div className="absolute top-1/3 right-10 w-96 h-96 rounded-full bg-orange-100/35 blur-3xl" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 rounded-full bg-amber-100/40 blur-3xl" />

        {/* Small translucent decorative circles (matching screenshot) */}
        <div className="absolute top-28 left-6 w-14 h-14 rounded-full bg-black/[0.03]" />
        <div className="absolute top-16 left-48 w-10 h-10 rounded-full bg-black/[0.03]" />
        <div className="absolute bottom-24 left-1/4 w-12 h-12 rounded-full bg-black/[0.03]" />

        {/* Halftone / Dot matrix clusters on the right side behind the cards */}
        <div className="absolute right-4 lg:right-16 top-20 opacity-30 hidden sm:grid grid-cols-4 gap-3.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={`dot-top-${i}`}
              className="w-3.5 h-3.5 rounded-full bg-[#134e3a]/30 transition-transform hover:scale-125"
            />
          ))}
        </div>

        <div className="absolute right-2 bottom-16 opacity-35 hidden md:grid grid-cols-5 gap-3">
          {Array.from({ length: 20 }).map((_, i) => (
            <span
              key={`dot-bot-${i}`}
              className="w-3 h-3 rounded-full bg-[#134e3a]/25"
            />
          ))}
        </div>

        {/* Top-left small green triangle doodle */}
        <svg
          className="absolute top-16 left-28 w-5 h-5 text-[#134e3a]/40 rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polygon points="12 4, 21 20, 3 20" />
        </svg>

        {/* Floating warm orange plus icon near center-top */}
        <svg
          className="absolute top-20 left-1/2 -translate-x-10 w-5 h-5 text-[#f97316]/70"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>

        {/* Top-right curved swoosh doodle */}
        <svg
          className="absolute top-16 right-20 w-8 h-8 text-[#f59e0b]/60 hidden sm:block"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M6 24 C14 18, 22 26, 26 8 M20 6 L26 8 L27 15" />
        </svg>

        {/* Bottom orange plus icon */}
        <svg
          className="absolute bottom-16 left-60 w-5 h-5 text-[#f97316]/70 hidden sm:block"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>

        {/* Bottom swirl / squiggle doodle */}
        <svg
          className="absolute bottom-14 left-1/2 -translate-x-12 w-8 h-8 text-[#f59e0b]/70 hidden sm:block"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M6 16 C8 10, 14 8, 18 12 C22 16, 26 14, 26 10" />
        </svg>

        {/* Bottom-right small teal triangle */}
        <svg
          className="absolute bottom-12 right-36 w-5 h-5 text-[#134e3a]/50 -rotate-45 hidden sm:block"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polygon points="12 4, 21 20, 3 20" />
        </svg>
      </div>

      <div className="container relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[580px]">
          
          {/* ═════════════════════════════════════════════════════════
              LEFT COLUMN: Eyebrow + Headline with Dotted Box + CTAs
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-6 space-y-6 lg:space-y-7 pt-4 lg:pt-0">
            
            {/* Pill Eyebrow Badge */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold bg-[#fff1e6] text-[#ea580c] border border-[#fed7aa]/60 shadow-xs">
                Intuitive IT Solutions & MSCE Prep
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#0f3d2e] leading-[1.14]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <span className="block">Best Solution And</span>
              
              {/* Highlighted Dotted Bounding Box with Figma handles & flower icon */}
              <span className="relative inline-block my-1.5 sm:my-2">
                
                {/* 4-petal flower / blossom icon on top edge */}
                <motion.span
                  className="absolute -top-6 right-6 sm:right-10 flex items-center justify-center z-20 pointer-events-none"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 15 }}
                >
                  <svg
                    className="w-8 h-8 text-[#f59e0b] drop-shadow-sm"
                    viewBox="0 0 32 32"
                    fill="currentColor"
                  >
                    {/* 4 smooth floral petals matching design */}
                    <ellipse cx="16" cy="8" rx="3.5" ry="5.5" />
                    <ellipse cx="16" cy="24" rx="3.5" ry="5.5" />
                    <ellipse cx="8" cy="16" rx="5.5" ry="3.5" />
                    <ellipse cx="24" cy="16" rx="5.5" ry="3.5" />
                    <circle cx="16" cy="16" r="2.8" fill="#ea580c" />
                  </svg>
                </motion.span>

                {/* The Box itself */}
                <span className="relative inline-flex items-center px-3.5 sm:px-5 py-1 sm:py-1.5 rounded-sm bg-[#fff2e8] border-2 border-dashed border-[#f97316]/70 shadow-xs">
                  {/* Figma-style 4 corner anchor nodes */}
                  <span className="absolute -top-1 -left-1 w-2 h-2 bg-[#f97316] border border-white" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#f97316] border border-white" />
                  <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-[#f97316] border border-white" />
                  <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-[#f97316] border border-white" />
                  
                  {/* Middle anchor handles */}
                  <span className="absolute top-1/2 -translate-y-1/2 -left-1 w-1.5 h-1.5 bg-[#f97316] border border-white" />
                  <span className="absolute top-1/2 -translate-y-1/2 -right-1 w-1.5 h-1.5 bg-[#f97316] border border-white" />
                  
                  <span className="text-[#0f3d2e] font-extrabold tracking-tight">
                    Grow Your Business
                  </span>
                </span>
              </span>

              <span className="block mt-1 sm:mt-1.5">Easier Than Ever</span>
            </motion.h1>

            {/* Subtitle / Paragraph */}
            <motion.p
              className="text-[#4b5852] text-base sm:text-[1.05rem] leading-relaxed max-w-lg font-normal"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Structured lessons in English & Chichewa, interactive AI tutoring, and real past exam questions — everything you need to study smarter, master every topic, and pass your MSCE exams.
            </motion.p>

            {/* Action Buttons (Schedule A Call & Watch Videos) */}
            <motion.div
              className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {/* Primary Call To Action Button (Dark Teal Pill) */}
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-7 sm:px-8 py-3.5 rounded-full text-white text-sm sm:text-base font-semibold bg-[#134e3a] hover:bg-[#0c3929] shadow-md shadow-[#134e3a]/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Schedule A Call
              </Link>

              {/* Watch Videos Button */}
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex items-center gap-3 text-sm sm:text-base font-semibold text-[#0f3d2e] hover:text-[#134e3a] transition-colors group cursor-pointer"
              >
                <span className="w-10 h-10 rounded-full bg-white border border-[#134e3a]/15 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:border-[#134e3a]/30 transition-all">
                  <Play size={13} className="text-[#134e3a] fill-[#134e3a] translate-x-0.5" />
                </span>
                <span>Watch Videos</span>
              </button>
            </motion.div>

            {/* Bottom Left: Scroll Down with Hand-drawn Doodle Arrow */}
            <motion.div
              className="pt-6 sm:pt-10 flex flex-col items-start cursor-pointer group"
              onClick={scrollToNext}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
            >
              <span className="text-xs font-semibold text-[#134e3a]/75 group-hover:text-[#134e3a] transition-colors tracking-wide">
                Scroll Down
              </span>
              
              {/* Playful looping down arrow doodle */}
              <svg
                className="w-6 h-11 text-[#134e3a]/70 group-hover:text-[#134e3a] transition-colors -ml-1 mt-0.5"
                viewBox="0 0 24 44"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2 C12 18, 4 22, 10 32 C12 35, 12 37, 12 40 M7 35 L12 41 L17 35" />
              </svg>
            </motion.div>

          </div>

          {/* ═════════════════════════════════════════════════════════
              RIGHT COLUMN: Layered Geometric Shapes + Student Cutout
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-6 relative flex justify-center items-center select-none pt-4 lg:pt-0">
            
            {/* The Stacked Geometric Artboard */}
            <div className="relative w-full max-w-[460px] sm:max-w-[500px] h-[480px] sm:h-[540px] flex items-center justify-center">

              {/* 1. Behind Left: Soft Pastel Yellow Card */}
              <motion.div
                className="absolute left-4 sm:left-6 top-16 sm:top-20 w-44 sm:w-52 h-64 sm:h-72 rounded-[34px] sm:rounded-[38px] bg-[#fed7aa] -z-10 shadow-sm"
                initial={{ opacity: 0, scale: 0.85, x: -20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
              />

              {/* 2. Top-Right: Warm Vibrant Coral/Orange Card */}
              <motion.div
                className="absolute right-4 sm:right-8 top-6 sm:top-8 w-44 sm:w-52 h-44 sm:h-52 rounded-[34px] sm:rounded-[38px] bg-[#f97316] -z-10 shadow-md"
                initial={{ opacity: 0, scale: 0.85, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25 }}
              />

              {/* 3. Bottom-Right: Deep Malawian Forest Teal Card */}
              <motion.div
                className="absolute right-4 sm:right-8 bottom-4 sm:bottom-6 w-44 sm:w-52 h-48 sm:h-56 rounded-[34px] sm:rounded-[38px] bg-[#134e3a] -z-10 shadow-lg"
                initial={{ opacity: 0, scale: 0.85, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
              />

              {/* 4. Signature Thick White Outline Ribbon Loop (over bottom card) */}
              <motion.div
                className="absolute right-10 sm:right-16 bottom-8 sm:bottom-12 w-40 sm:w-48 h-40 sm:h-48 rounded-[38px] sm:rounded-[44px] border-[12px] sm:border-[16px] border-white -z-5 pointer-events-none shadow-xs"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.35 }}
              />

              {/* 5. Excited Student Cutout (pointing thumb back to headline) */}
              <motion.div
                className="relative z-10 w-full h-full flex items-end justify-center pointer-events-none"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.2, ease: "easeOut" }}
              >
                <img
                  src={studentPointingImg}
                  alt="Excited student pointing to Ophunzila learning solutions"
                  className="w-auto h-[440px] sm:h-[500px] object-contain drop-shadow-xl"
                  loading="eager"
                  decoding="async"
                />
              </motion.div>

              {/* Floating micro-badge: 85% Pass Rate */}
              <motion.div
                className="absolute -bottom-2 -left-2 sm:left-4 z-20 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#134e3a]/10 shadow-lg flex items-center gap-3"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#134e3a]">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0f3d2e] leading-tight">85% Pass Rate</p>
                  <p className="text-[10px] text-muted-foreground">MSCE Examinations</p>
                </div>
              </motion.div>

              {/* Floating micro-badge: AI Study Tutor */}
              <motion.div
                className="absolute top-2 -left-3 sm:left-0 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#134e3a]/10 shadow-lg flex items-center gap-2"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#16a064] animate-pulse" />
                <span className="text-xs font-bold text-[#0f3d2e]">24/7 AI Tutor Ready</span>
              </motion.div>

            </div>

          </div>

        </div>
      </div>

      {/* ── Watch Video Interactive Demo Modal ── */}
      <AnimatePresence>
        {videoOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVideoOpen(false)}
            />

            {/* Modal Dialog */}
            <motion.div
              className="relative w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl z-10 border border-[#134e3a]/10"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-[#134e3a]" />
                  <h3 className="font-bold text-[#0f3d2e] text-lg">Ophunzila Platform Overview</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Video Player / Interactive Preview */}
              <div className="mt-4 aspect-video rounded-2xl bg-[#0f3d2e] overflow-hidden flex flex-col items-center justify-center relative text-white p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mb-3">
                  <Play size={28} className="translate-x-0.5 fill-white" />
                </div>
                <h4 className="font-bold text-lg">Experience Ophunzila in Action</h4>
                <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-md">
                  Discover how our syllabus-aligned lessons, AI tutor in English & Chichewa, and past exam simulations boost MSCE student scores.
                </p>
                <Link
                  to="/signup"
                  onClick={() => setVideoOpen(false)}
                  className="mt-4 px-6 py-2.5 rounded-full bg-[#16a064] hover:bg-[#138a5b] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Start Your Free Trial
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Hero;
