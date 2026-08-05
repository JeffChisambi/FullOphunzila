import { useState, useMemo, type SVGProps } from "react";
import {
  ChevronLeft, ChevronRight, BookOpen, Image as ImageIcon,
  CheckCircle2, ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTypewriter } from "@/hooks/useTypewriter";
import VoiceAssist, { VoiceLanguageToggle } from "./VoiceAssist";
import type { ApiTopicWithSubtopics, ApiExplanationBlock, ExplanationImage } from "@/lib/api";

/* --------------- Image type badge --------------- */
const IMAGE_TYPE_STYLES: Record<string, string> = {
  "2D":   "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  "REAL": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  "3D":   "bg-violet-100 text-violet-700 ring-2 ring-violet-300/60 dark:bg-violet-900/40 dark:text-violet-300",
};

function ImageBadge({ type }: { type: string }) {
  return (
    <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full", IMAGE_TYPE_STYLES[type] ?? "bg-muted text-muted-foreground")}>
      {type}
    </span>
  );
}

function ExplanationImageView({ img }: { img: ExplanationImage }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl overflow-hidden border bg-card shadow-sm",
        img.type === "3D" ? "ring-2 ring-violet-400/40" : "border-border"
      )}
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-b border-border">
        <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
        <ImageBadge type={img.type} />
      </div>
      <div className="p-3 bg-white dark:bg-zinc-950 flex items-center justify-center min-h-[140px] sm:min-h-[180px]">
        <img
          src={img.url}
          alt={`${img.type} diagram`}
          className="max-w-full max-h-[260px] sm:max-h-[320px] object-contain"
          loading="lazy"
        />
      </div>
    </motion.div>
  );
}

/* --------------- Slide content --------------- */
function SlideContent({
  block,
  language,
}: {
  block: ApiExplanationBlock;
  language: "English" | "Chichewa";
}) {
  const images = Array.isArray(block.images) ? block.images : [];

  return (
    <div className="space-y-4">
      {/* Text card */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-sm">
        <div 
          className="text-[15px] sm:text-[17px] leading-relaxed text-foreground font-medium prose prose-sm sm:prose-base dark:prose-invert max-w-none
            prose-headings:font-heading prose-headings:text-foreground
            prose-p:text-foreground/80 prose-p:leading-relaxed
            prose-strong:text-foreground prose-li:text-foreground/80
            prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5
            prose-table:border prose-table:border-border prose-th:bg-muted prose-th:p-2 prose-td:p-2 prose-td:border-t prose-td:border-border"
          dangerouslySetInnerHTML={{ __html: block.text_content }}
        />
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50 flex-wrap">
          <VoiceAssist text={block.text_content.replace(/<[^>]*>/g, '')} language={language} />
        </div>
      </div>

      {/* Images — stacked on mobile */}
      {images.length > 0 && (
        <div className={cn(
          "grid gap-3",
          images.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
        )}>
          {images.map((img, i) => (
            <ExplanationImageView key={i} img={img} />
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------- Types --------------- */
type SlideItem = {
  id: string;
  topicTitle: string;
  subtopicTitle: string;
  topicIndex: number;
  block: ApiExplanationBlock;
};

/* --------------- Main component --------------- */
export default function StructuredLessonView({ structure }: { structure: ApiTopicWithSubtopics[] }) {
  const [language, setLanguage]     = useState<"English" | "Chichewa">("English");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection]   = useState(0);

  const slides = useMemo<SlideItem[]>(() => {
    const list: SlideItem[] = [];
    structure.forEach((topic, ti) => {
      topic.subtopics.forEach((sub) => {
        sub.explanations.forEach((block) => {
          list.push({
            id: `block-${block.id}`,
            topicTitle: topic.title,
            subtopicTitle: sub.title,
            topicIndex: ti,
            block,
          });
        });
      });
    });
    return list;
  }, [structure]);

  const total   = slides.length;
  const current = slides[currentIndex];
  const isLast  = currentIndex === total - 1;
  const isFirst = currentIndex === 0;

  function goNext() {
    if (!isLast) {
      setDirection(1);
      setCurrentIndex(p => p + 1);
    }
  }

  function goPrev() {
    if (!isFirst) {
      setDirection(-1);
      setCurrentIndex(p => p - 1);
    }
  }

  /* Empty state */
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center bg-card rounded-2xl border border-dashed border-border p-6">
        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-3">
          <BookOpen className="w-6 h-6 text-muted-foreground/40" />
        </div>
        <p className="font-semibold text-foreground text-sm">No content yet</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          The admin hasn't added topics and explanations for this lesson yet.
        </p>
      </div>
    );
  }

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 56 : -56, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (dir: number) => ({ x: dir < 0 ? 56 : -56, opacity: 0 }),
  };

  return (
    <div className="space-y-2">

      {/* -- Progress bar row -- */}
      <div className="flex items-center gap-3 px-1">
        {/* Progress pills */}
        <div className="flex gap-1 flex-1 overflow-hidden">
          {slides.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 shrink-0",
                i === currentIndex ? "w-6 bg-primary"
                  : i < currentIndex ? "w-2 bg-primary/40"
                  : "w-2 bg-muted"
              )}
            />
          ))}
        </div>
        {/* Counter */}
        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest shrink-0">
          {currentIndex + 1}/{total}
        </span>
        {/* Language toggle */}
        <VoiceLanguageToggle language={language} onChange={setLanguage} />
      </div>

      {/* -- Animated slide -- */}
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x:       { type: "spring", stiffness: 320, damping: 32 },
              opacity: { duration: 0.15 },
            }}
          >
            <SlideContent block={current.block} language={language} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* -- Completion banner -- */}
      {isLast && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-4 rounded-2xl flex items-start sm:items-center gap-3"
        >
          <div className="w-9 h-9 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="font-bold text-emerald-900 dark:text-emerald-300 text-sm">You've reached the end!</p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
              Press "Finish Lesson" to take the quiz and lock in your progress.
            </p>
          </div>
        </motion.div>
      )}

      {/* -- Navigation — always in-flow, never fixed -- */}
      <div className="flex items-center justify-between gap-3">
        {/* Previous */}
        <button
          onClick={goPrev}
          disabled={isFirst}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all select-none",
            isFirst
              ? "invisible pointer-events-none"
              : "bg-muted text-foreground hover:bg-muted/70 active:scale-95"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {/* Counter */}
        <span className="text-xs font-semibold text-muted-foreground">
          {currentIndex + 1} / {total}
        </span>

        {/* Next / Finish */}
        {isLast ? (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("complete-lesson"))}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-bold shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finish Lesson</span>
          </button>
        ) : (
          <button
            onClick={goNext}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-bold shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all group"
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

    </div>
  );
}

/* --------------- Inline Trophy SVG --------------- */
function Trophy(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24" height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
