import { ChevronLeft, ChevronRight, CheckCircle, Lock, List } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ApiLesson, ProgressResponse } from "@/lib/api";

interface Props {
  lesson:   ApiLesson;
  progress: ProgressResponse | null;
  allLessons: ApiLesson[];
  onShowList: () => void;
}

export default function ProgressNavigation({ lesson, progress, allLessons, onShowList }: Props) {
  const navigate = useNavigate();

  const completedSet = new Set(progress?.completedLessons ?? []);
  const sortedLessons = [...allLessons].sort((a, b) => a.lesson_order - b.lesson_order);
  const currentIndex  = sortedLessons.findIndex(l => l.id === lesson.id);
  const prevLesson    = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson    = currentIndex < sortedLessons.length - 1 ? sortedLessons[currentIndex + 1] : null;
  const nextUnlocked  = nextLesson ? completedSet.has(lesson.id) : false;

  const completedCount = completedSet.size;
  const totalCount     = allLessons.length;
  const progressPct    = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      {/* Progress bar */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-foreground">Course Progress</span>
          <span className="text-xs text-muted-foreground">{completedCount}/{totalCount} lessons done</span>
        </div>
        <div className="bg-muted/60 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => prevLesson && navigate(`/lesson/${prevLesson.id}`)}
          disabled={!prevLesson}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border
            text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={15} />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <button
          onClick={onShowList}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg
            border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <List size={14} />
          All Lessons
        </button>

        <button
          onClick={() => nextLesson && nextUnlocked && navigate(`/lesson/${nextLesson.id}`)}
          disabled={!nextLesson || !nextUnlocked}
          title={nextLesson && !nextUnlocked ? "Pass the quiz first to unlock the next lesson" : undefined}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors
            ${nextLesson && nextUnlocked
              ? "bg-primary text-white hover:bg-primary/90"
              : nextLesson
                ? "border border-border text-muted-foreground cursor-not-allowed opacity-50"
                : "border border-border text-muted-foreground opacity-40 cursor-not-allowed"
            }`}
        >
          <span className="hidden sm:inline">Next</span>
          {nextLesson && !nextUnlocked
            ? <Lock size={13} />
            : <ChevronRight size={15} />
          }
        </button>
      </div>

      {/* Lesson list (mini) */}
      <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
        {sortedLessons.map((l, idx) => {
          const done    = completedSet.has(l.id);
          const current = l.id === lesson.id;
          const locked  = !done && idx > 0 && !completedSet.has(sortedLessons[idx - 1]?.id);
          return (
            <button
              key={l.id}
              onClick={() => !locked && navigate(`/lesson/${l.id}`)}
              disabled={locked}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
                current ? "bg-primary/10 text-primary"
                : done   ? "text-muted-foreground hover:bg-muted/60"
                : locked ? "text-muted-foreground/40 cursor-not-allowed"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                done ? "bg-primary/15" : current ? "bg-primary/15" : "bg-muted"
              }`}>
                {done
                  ? <CheckCircle size={10} className="text-primary" />
                  : locked
                    ? <Lock size={8} className="text-muted-foreground/40" />
                    : <span className="text-[9px] font-bold text-muted-foreground">{idx + 1}</span>
                }
              </span>
              <span className="flex-1 truncate">{l.title}</span>
              {current && <span className="text-[10px] text-primary font-medium shrink-0">Now</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
