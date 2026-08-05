import { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useOutletContext } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight, Bot, Loader2, AlertCircle, BookOpen, Layers,
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import LessonModeSwitcher, { type LessonMode } from "@/components/lesson/LessonModeSwitcher";
import LessonContent from "@/components/lesson/LessonContent";
import AITutorPanel from "@/components/lesson/AITutorPanel";
import EndOfLessonQuiz from "@/components/lesson/EndOfLessonQuiz";
import ProgressNavigation from "@/components/lesson/ProgressNavigation";
import StructuredLessonView from "@/components/lesson/StructuredLessonView";
import { cn } from "@/lib/utils";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import {
  getLessonById,
  getLessonsByCourse,
  getLessonContext,
  getMyProgress,
  getLessonStructure,
  type AttemptResult,
} from "@/lib/api";

export default function Lesson() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate     = useNavigate();
  const queryClient  = useQueryClient();
  const { setTitle, setSubtitle, setHeaderRight, setNoPadding } = useOutletContext<DashboardLayoutContext>();

  const [mode,        setMode]        = useState<LessonMode>("reading");
  const [aiOpen,      setAiOpen]      = useState(false);
  const [showQuiz,    setShowQuiz]    = useState(false);
  const [activeTab,   setActiveTab]   = useState<"media" | "structured">("structured");

  /* -- Listen for complete event from Structured View -- */
  useEffect(() => {
    const handleComplete = () => {
      setShowQuiz(true);
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    };
    window.addEventListener('complete-lesson', handleComplete);
    return () => window.removeEventListener('complete-lesson', handleComplete);
  }, []);

  /* -- Fetch lesson detail + content -- */
  const {
    data:  lessonDetail,
    isLoading: lessonLoading,
    error: lessonError,
  } = useQuery({
    queryKey:  ["lesson", lessonId],
    queryFn:   () => getLessonById(lessonId!),
    enabled:   !!lessonId,
    staleTime: 30_000,
  });

  const lesson  = lessonDetail?.lesson;
  const content = lessonDetail?.content;

  /* -- Auto-select the first available mode -- */
  const effectiveMode: LessonMode = (() => {
    if (!content) return mode;
    if (content[mode]) return mode;
    if (content.video)   return "video";
    if (content.reading) return "reading";
    if (content.audio)   return "audio";
    return mode;
  })();

  /* -- Fetch sibling lessons (for progress nav) -- */
  const { data: allLessons = [] } = useQuery({
    queryKey: ["lessons", lesson?.course_id],
    queryFn:  () => getLessonsByCourse(lesson!.course_id),
    enabled:  !!lesson?.course_id,
    staleTime: 60_000,
  });

  /* -- Fetch progress for this course -- */
  const { data: progress, refetch: refetchProgress } = useQuery({
    queryKey: ["progress", lesson?.course_id],
    queryFn:  () => getMyProgress(lesson!.course_id),
    enabled:  !!lesson?.course_id,
    staleTime: 10_000,
  });

  /* -- Fetch structured content -- */
  const { data: lessonStructure = [] } = useQuery({
    queryKey: ["lesson-structure", lessonId],
    queryFn:  () => getLessonStructure(lessonId!),
    enabled:  !!lessonId,
    staleTime: 30_000,
  });

  const hasStructured = lessonStructure.length > 0;
  const hasMedia      = !!(content?.video || content?.reading || content?.audio);

  /* -- Fetch AI context (lazy — only when AI panel opens) -- */
  const { data: aiContext } = useQuery({
    queryKey: ["lessonContext", lessonId],
    queryFn:  () => getLessonContext(lessonId!),
    enabled:  !!lessonId && aiOpen,
    staleTime: 300_000,
  });

  /* -- After passing the quiz, refresh progress -- */
  function handleQuizPassed(result: AttemptResult) {
    refetchProgress();
    queryClient.invalidateQueries({ queryKey: ["progress", lesson?.course_id] });
  }

  /* -- Sync header with lesson data -- */
  useEffect(() => {
    if (lessonLoading) {
      setTitle("Loading lesson…");
      setSubtitle("");
      setHeaderRight(undefined);
    } else if (lessonError || !lesson) {
      setTitle("Lesson not found");
      setSubtitle("");
      setHeaderRight(undefined);
    } else {
      setTitle(lesson.title);
      setSubtitle([lesson.level_name, lesson.course_title].filter(Boolean).join(" › "));
      setHeaderRight(
        <button
          onClick={() => setAiOpen(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
            aiOpen
              ? "bg-primary/10 text-primary border-primary/30"
              : "border-border text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <AIAvatarNavIcon size={16} active={aiOpen} />
          <span className="hidden sm:inline">AI Tutor</span>
        </button>
      );
    }
    return () => setHeaderRight(undefined);
  }, [lessonLoading, lessonError, lesson, aiOpen, setTitle, setSubtitle, setHeaderRight]);

  /* -- Loading state -- */
  if (lessonLoading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-muted-foreground">
        <Loader2 size={22} className="animate-spin" />
        <span>Loading lesson…</span>
      </div>
    );
  }

  /* -- Error state -- */
  if (lessonError || !lesson || !content) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
        <AlertCircle size={36} className="opacity-40" />
        <p className="text-sm">This lesson could not be loaded. It may not exist or you may not have access.</p>
        <button
          onClick={() => navigate("/courses")}
          className="text-sm text-primary hover:underline font-medium"
        >
          Back to Subjects
        </button>
      </div>
    );
  }

  return (
    <>
      {/* -- Breadcrumb -- */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4 flex-wrap">
        <Link to="/courses" className="hover:text-foreground transition-colors">Subjects</Link>
        {lesson.course_title && (
          <>
            <ChevronRight size={12} />
            <span>{lesson.course_title}</span>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-foreground font-medium truncate max-w-[200px]">{lesson.title}</span>
      </nav>

      {/* -- Main layout: content + optional AI sidebar -- */}
      <div className={`grid gap-5 ${aiOpen ? "lg:grid-cols-[1fr_340px]" : "grid-cols-1"}`}>

        {/* -- Left: lesson content column -- */}
        <div className="min-w-0 space-y-4">

          {/* Lesson header */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs bg-primary/10 text-primary font-semibold px-2.5 py-0.5 rounded-full">
                Lesson {lesson.lesson_order}
              </span>
              {lesson.level_name && (
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{lesson.level_name}</span>
              )}
            </div>
            <h1 className="font-heading font-bold text-foreground text-lg leading-snug mb-1">{lesson.title}</h1>
            {lesson.description && (
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">{lesson.description}</p>
            )}

            {/* Tab switcher */}
            {(hasStructured || hasMedia) && (
              <div className="flex items-center gap-1 p-1 bg-muted/70 rounded-xl mt-3">
                {hasStructured && (
                  <button
                    onClick={() => setActiveTab("structured")}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center",
                      activeTab === "structured"
                        ? "bg-background shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Slides</span>
                  </button>
                )}
                {hasMedia && (
                  <button
                    onClick={() => setActiveTab("media")}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center",
                      activeTab === "media"
                        ? "bg-background shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Media</span>
                  </button>
                )}
              </div>
            )}

            {/* Media mode switcher (only shown in media tab) */}
            {activeTab === "media" && hasMedia && (
              <div className="mt-2">
                <LessonModeSwitcher
                  mode={effectiveMode}
                  onChange={setMode}
                  content={content}
                />
              </div>
            )}
          </div>

          {/* Content area */}
          {activeTab === "structured" && hasStructured ? (
            <StructuredLessonView structure={lessonStructure} lessonTitle={lesson.title} />
          ) : (
            <LessonContent mode={effectiveMode} content={content} />
          )}

          {/* Quiz section */}
          <div className="space-y-3">
            {!showQuiz ? (
              <div className="flex items-center justify-between bg-card rounded-xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Ready to test yourself?</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Take the end-of-lesson assessment to unlock the next lesson.</p>
                </div>
                <button
                  onClick={() => setShowQuiz(true)}
                  className="shrink-0 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Take Quiz
                </button>
              </div>
            ) : (
              <EndOfLessonQuiz
                lessonId={lesson.id}
                courseId={lesson.course_id}
                onPassed={handleQuizPassed}
              />
            )}
          </div>

          {/* Progress navigation */}
          <ProgressNavigation
            lesson={lesson}
            progress={progress ?? null}
            allLessons={allLessons}
            onShowList={() => {}}
          />
        </div>

        {/* -- Right: AI Tutor sidebar -- */}
        {aiOpen && (
          <div className="lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-6rem)]">
            <AITutorPanel
              lessonContext={aiContext ?? null}
              open={aiOpen}
              onClose={() => setAiOpen(false)}
            />
          </div>
        )}
      </div>

      {/* -- Mobile AI Tutor bottom sheet -- */}
      {aiOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setAiOpen(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-background rounded-t-2xl h-[70vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <AITutorPanel
              lessonContext={aiContext ?? null}
              open={aiOpen}
              onClose={() => setAiOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
