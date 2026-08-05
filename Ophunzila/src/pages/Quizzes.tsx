import { useState, useMemo, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  FileQuestion, Clock, Search, RotateCcw, BookOpen,
  Trophy, CheckCircle, XCircle, ChevronLeft, Star,
  ChevronRight, Zap, Target, TrendingUp, Award,
  ExternalLink, Loader2,
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { getMyAttempts, getAllQuizzes, type PublicQuiz, AttemptRecord } from "@/lib/api";
import { getCourseStyle } from "@/lib/courseStyles";

/* ----------------------------------------------
   Types
---------------------------------------------- */
type Option    = { label: string; text: string };
type Question  = { id: string; text: string; options: Option[]; correct: number; explanation: string };
type QuizStatus = "not-started" | "completed";
type Quiz = {
  id: string; title: string; subject: string; icon: string;
  cardColor: string; iconBg: string; badgeCls: string;
  questions: Question[]; timeEstimate: string;
  status: QuizStatus; lastScore?: number; lastDate?: string;
};

/* ----------------------------------------------
   Transform DB quiz → UI quiz
---------------------------------------------- */
const LABELS = ["A", "B", "C", "D"];

function dbToUiQuiz(dbQuiz: PublicQuiz, index: number): Quiz {
  const style = getCourseStyle(dbQuiz.course_title, index);
  return {
    id:           dbQuiz.id,
    title:        dbQuiz.lesson_title,
    subject:      dbQuiz.course_title,
    icon:         style.icon,
    cardColor:    style.color,
    iconBg:       style.iconBg,
    badgeCls:     style.badge,
    timeEstimate: `~${Math.max(2, Math.ceil(dbQuiz.question_count * 1.2))} mins`,
    status:       "not-started",
    questions:    dbQuiz.questions.map(q => ({
      id:          q.id,
      text:        q.text,
      options:     q.options.map((text, i) => ({ label: LABELS[i] ?? String(i + 1), text })),
      correct:     q.correct_index,
      explanation: "",
    })),
  };
}

/* ----------------------------------------------
   Helpers
---------------------------------------------- */
function scoreFeedback(pct: number) {
  if (pct >= 80) return { msg: "Excellent work! You're MSCE ready! 🏆", color: "text-primary"  };
  if (pct >= 60) return { msg: "Good job! Keep practising. 👏",         color: "text-blue-600 dark:text-blue-400" };
  if (pct >= 40) return { msg: "You're getting there! Try again. 💪",   color: "text-amber-600 dark:text-amber-400" };
  return          { msg: "Keep studying and give it another go! 📚",     color: "text-destructive" };
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* ----------------------------------------------
   Sub-components
---------------------------------------------- */
function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 75
    ? "bg-primary/10 text-primary"
    : score >= 50
      ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
      : "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400";
  return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cls}`}>{score}%</span>;
}

function QuizCard({ quiz, onStart }: { quiz: Quiz; onStart: (q: Quiz) => void }) {
  return (
    <div className={`bg-card rounded-xl border ${quiz.cardColor} p-4 flex flex-col gap-3`}>
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 ${quiz.iconBg}`}>
          {quiz.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-heading font-semibold text-foreground text-sm leading-tight">{quiz.title}</p>
          <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${quiz.badgeCls}`}>
            {quiz.subject}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
        <span className="flex items-center gap-1"><FileQuestion size={12} />{quiz.questions.length} Questions</span>
        <span className="flex items-center gap-1"><Clock size={12} />{quiz.timeEstimate}</span>
      </div>

      <button
        onClick={() => onStart(quiz)}
        className="w-full py-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 bg-primary text-white hover:bg-primary/90"
      >
        <Zap size={12} /> Start Quiz
      </button>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-heading font-bold text-foreground leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

/* ----------------------------------------------
   History row component
---------------------------------------------- */
function HistoryRow({
  attempt, isLast, onGoToLesson,
}: {
  attempt: AttemptRecord;
  isLast: boolean;
  onGoToLesson: (lessonId: string) => void;
}) {
  const style = getCourseStyle(attempt.course_title);
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${!isLast ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors`}>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 ${style.iconBg}`}>
        {style.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">{attempt.lesson_title}</p>
        <p className="text-xs text-muted-foreground truncate">{attempt.course_title} · {formatDate(attempt.completed_at)}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {attempt.passed
          ? <CheckCircle size={13} className="text-primary" />
          : <XCircle size={13} className="text-destructive" />}
        <ScoreBadge score={attempt.score} />
        <button
          onClick={() => onGoToLesson(attempt.lesson_id)}
          className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5"
          title="Go to lesson"
        >
          <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------
   Main Page
---------------------------------------------- */
type View = "list" | "quiz" | "results";

export default function Quizzes() {
  const navigate = useNavigate();
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  /* -- API data -- */
  const { data: attemptsData, isLoading: loadingAttempts } = useQuery({
    queryKey: ["myAttempts"],
    queryFn: getMyAttempts,
  });
  const { data: dbQuizzes = [], isLoading: quizzesLoading } = useQuery({
    queryKey: ["allQuizzes"],
    queryFn:  getAllQuizzes,
  });

  /* -- Transform DB quizzes → UI quizzes -- */
  const allQuizzes: Quiz[] = useMemo(
    () => dbQuizzes.map((dbQ, i) => dbToUiQuiz(dbQ, i)),
    [dbQuizzes]
  );

  /* -- List-view state -- */
  const [search,  setSearch]  = useState("");
  const [subject, setSubject] = useState("All");

  /* -- Quiz-taking state -- */
  const [view,       setView]       = useState<View>("list");
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQ,   setCurrentQ]   = useState(0);
  const [answers,    setAnswers]     = useState<(number | null)[]>([]);
  const [answered,   setAnswered]    = useState(false);

  useEffect(() => {
    if (view === "list") {
      setTitle("Quizzes");
      setSubtitle("Test your knowledge and track performance");
    } else if (view === "quiz" && activeQuiz) {
      setTitle(activeQuiz.title);
      setSubtitle(`${activeQuiz.subject} · Question ${currentQ + 1} of ${activeQuiz.questions.length}`);
    } else if (view === "results" && activeQuiz) {
      setTitle("Results");
      setSubtitle(`${activeQuiz.subject} · ${activeQuiz.title}`);
    }
  }, [view, activeQuiz, currentQ, setTitle, setSubtitle]);

  /* -- Derived -- */
  const subjectOptions = useMemo(() => {
    const fromQuizzes = allQuizzes.map(q => q.subject);
    const all = Array.from(new Set(fromQuizzes)).sort();
    return ["All", ...all];
  }, [allQuizzes]);

  const filtered = useMemo(() => {
    return allQuizzes.filter(q => {
      const matchSub = subject === "All" || q.subject === subject;
      const matchQ   = q.title.toLowerCase().includes(search.toLowerCase()) ||
                       q.subject.toLowerCase().includes(search.toLowerCase());
      return matchSub && matchQ;
    });
  }, [search, subject, allQuizzes]);

  const attempts       = attemptsData?.attempts       ?? [];
  const totalAttempts  = attemptsData?.totalAttempts  ?? 0;
  const passedAttempts = attemptsData?.passedAttempts ?? 0;
  const avgScore       = attemptsData?.avgScore       ?? 0;
  const passRate       = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

  /* -- Handlers -- */
  function startQuiz(quiz: Quiz) {
    setActiveQuiz(quiz);
    setCurrentQ(0);
    setAnswers(new Array(quiz.questions.length).fill(null));
    setAnswered(false);
    setView("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectOption(idx: number) {
    if (answered) return;
    const next = [...answers];
    next[currentQ] = idx;
    setAnswers(next);
    setAnswered(true);
  }

  function nextQuestion() {
    if (!activeQuiz) return;
    if (currentQ < activeQuiz.questions.length - 1) {
      setCurrentQ(q => q + 1);
      setAnswered(false);
    } else {
      setView("results");
    }
  }

  function retake() {
    if (!activeQuiz) return;
    setCurrentQ(0);
    setAnswers(new Array(activeQuiz.questions.length).fill(null));
    setAnswered(false);
    setView("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* -- Results calc -- */
  const correctCount = activeQuiz
    ? answers.filter((a, i) => a === activeQuiz.questions[i].correct).length
    : 0;
  const pct      = activeQuiz ? Math.round((correctCount / activeQuiz.questions.length) * 100) : 0;
  const feedback = scoreFeedback(pct);

  /* -- Current question info -- */
  const question       = activeQuiz?.questions[currentQ];
  const selectedAnswer = answers[currentQ] ?? null;
  const isCorrect      = answered && selectedAnswer === question?.correct;

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  return (
    <>

      {/* ══════ LIST VIEW ══════ */}
      {view === "list" && (
        <div className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto">

          {/* -- Real stats from DB -- */}
          {loadingAttempts ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-border p-4 h-20 animate-pulse bg-muted/40" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={<Trophy size={18} />}   label="Total Quizzes"  value={totalAttempts}  sub="lesson quizzes taken" />
              <StatCard icon={<CheckCircle size={18}/>} label="Passed"       value={passedAttempts} sub={`${passRate}% pass rate`} />
              <StatCard icon={<Star size={18} />}     label="Average Score"  value={totalAttempts > 0 ? `${avgScore}%` : "—"} />
              <StatCard icon={<Target size={18} />}   label="Practice Quizzes" value={quizzesLoading ? "…" : allQuizzes.length} sub="available now" />
            </div>
          )}

          {/* -- Search + Subject filter -- */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search practice quizzes…"
                className="w-full pl-9 pr-4 py-2.5 bg-muted rounded-xl text-sm text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-primary/40 transition-colors"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {subjectOptions.map(s => (
                <button
                  key={s}
                  onClick={() => setSubject(s)}
                  className={`text-xs font-medium px-3 py-2 rounded-xl border transition-colors whitespace-nowrap ${
                    subject === s
                      ? "bg-primary text-white border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* -- Practice Quiz grid -- */}
          <section>
            <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2 mb-3">
              <Zap size={15} className="text-primary" /> Practice Quizzes
            </h2>
            {quizzesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-4 h-36 animate-pulse">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-11 h-11 bg-muted rounded-xl shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 bg-muted rounded w-3/4" />
                        <div className="h-5 bg-muted rounded-full w-24" />
                      </div>
                    </div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-4" />
                    <div className="h-9 bg-muted rounded-lg w-full" />
                  </div>
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map(q => (
                  <QuizCard key={q.id} quiz={q} onStart={startQuiz} />
                ))}
              </div>
            ) : allQuizzes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center text-3xl mb-3">📚</div>
                <h3 className="font-heading font-bold text-foreground text-base mb-1">No quizzes available yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  The admin hasn't published any quizzes yet. Check back soon!
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center text-3xl mb-3">📭</div>
                <h3 className="font-heading font-bold text-foreground text-base mb-1">No quizzes found</h3>
                <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                  Try a different search or subject filter.
                </p>
              </div>
            )}
          </section>

          {/* -- Real Lesson Quiz History from DB -- */}
          <section>
            <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2 mb-3">
              <Clock size={15} className="text-primary" /> Lesson Quiz History
            </h2>

            {loadingAttempts ? (
              <div className="bg-card rounded-xl border border-border divide-y divide-border">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3 animate-pulse">
                    <div className="w-9 h-9 bg-muted rounded-lg shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-muted rounded w-2/3" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : attempts.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-2xl mx-auto mb-3">📚</div>
                <p className="font-heading font-semibold text-foreground text-sm mb-1">No lesson quizzes yet</p>
                <p className="text-xs text-muted-foreground mb-4">
                  Complete a lesson to record your first quiz score here.
                </p>
                <a
                  href="/courses"
                  className="inline-flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <BookOpen size={13} /> Go to Subjects
                </a>
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                {attempts.map((a, i) => (
                  <HistoryRow
                    key={a.id}
                    attempt={a}
                    isLast={i === attempts.length - 1}
                    onGoToLesson={lessonId => navigate(`/lesson/${lessonId}`)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* -- Lesson quiz CTA -- */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary shrink-0">
              <TrendingUp size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">Lesson quizzes save to your record</p>
              <p className="text-xs text-muted-foreground">Your results from lesson pages appear in the history above.</p>
            </div>
            <a
              href="/courses"
              className="shrink-0 bg-primary text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5"
            >
              <BookOpen size={13} /> Subjects
            </a>
          </div>
        </div>
      )}

      {/* ══════ QUIZ TAKING VIEW ══════ */}
      {view === "quiz" && activeQuiz && question && (
        <div className="flex flex-col min-h-[calc(100dvh-57px-80px)] lg:min-h-[calc(100dvh-57px)]">

          {/* Back + progress bar */}
          <div className="px-4 lg:px-6 pt-4 pb-2 shrink-0">
            <button
              onClick={() => setView("list")}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ChevronLeft size={14} /> Back to Quizzes
            </button>

            {/* Progress bar */}
            <div className="flex items-center gap-3 mb-1">
              <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${((currentQ) / activeQuiz.questions.length) * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {currentQ + 1} / {activeQuiz.questions.length}
              </span>
            </div>
          </div>

          {/* Question card */}
          <div className="flex-1 px-4 lg:px-6 py-2 flex flex-col gap-4 max-w-2xl mx-auto w-full">
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <p className="font-heading font-semibold text-foreground text-base leading-snug">{question.text}</p>
            </div>

            {/* Options */}
            <div className="flex flex-col gap-3">
              {question.options.map((opt, idx) => {
                const isSelected  = selectedAnswer === idx;
                const isRight     = answered && idx === question.correct;
                const isWrong     = answered && isSelected && idx !== question.correct;
                return (
                  <button
                    key={idx}
                    onClick={() => selectOption(idx)}
                    disabled={answered}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center gap-3 ${
                      isRight  ? "border-primary bg-primary/10 text-primary" :
                      isWrong  ? "border-destructive bg-destructive/10 text-destructive" :
                      isSelected && !answered ? "border-primary bg-primary/5 text-primary" :
                      "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary/5"
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      isRight ? "bg-primary text-white" :
                      isWrong ? "bg-destructive text-white" :
                      "bg-muted text-muted-foreground"
                    }`}>{opt.label}</span>
                    {opt.text}
                    {isRight && <CheckCircle size={15} className="ml-auto text-primary" />}
                    {isWrong && <XCircle    size={15} className="ml-auto text-destructive" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation */}
            {answered && (
              <div className={`rounded-xl p-4 text-sm ${isCorrect ? "bg-primary/5 border border-primary/20" : "bg-destructive/5 border border-destructive/20"}`}>
                <p className={`font-semibold mb-1 ${isCorrect ? "text-primary" : "text-destructive"}`}>
                  {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">{question.explanation}</p>
              </div>
            )}
          </div>

          {/* Footer CTA */}
          {answered && (
            <div className="px-4 lg:px-6 pb-6 pt-2 max-w-2xl mx-auto w-full">
              <button
                onClick={nextQuestion}
                className="w-full py-3 bg-primary text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
              >
                {currentQ < activeQuiz.questions.length - 1
                  ? <><ChevronRight size={16} /> Next Question</>
                  : <><Trophy size={16} /> See Results</>}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════ RESULTS VIEW ══════ */}
      {view === "results" && activeQuiz && (
        <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-5">

          {/* Score card */}
          <div className="bg-card rounded-2xl border border-border p-6 text-center shadow-sm">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl font-heading font-black text-primary">{pct}%</span>
            </div>
            <h2 className="font-heading font-bold text-foreground text-lg mb-1">{activeQuiz.title}</h2>
            <p className={`text-sm font-medium ${feedback.color}`}>{feedback.msg}</p>
            <p className="text-xs text-muted-foreground mt-2">
              {correctCount} of {activeQuiz.questions.length} questions correct
            </p>
          </div>

          {/* Per-question review */}
          <div className="space-y-3">
            {activeQuiz.questions.map((q, i) => {
              const userAns = answers[i];
              const correct = userAns === q.correct;
              return (
                <div key={q.id} className={`bg-card rounded-xl border p-4 ${correct ? "border-primary/20" : "border-destructive/20"}`}>
                  <div className="flex items-start gap-2 mb-2">
                    {correct
                      ? <CheckCircle size={15} className="text-primary shrink-0 mt-0.5" />
                      : <XCircle    size={15} className="text-destructive shrink-0 mt-0.5" />}
                    <p className="text-sm font-medium text-foreground">{q.text}</p>
                  </div>
                  <p className="text-xs text-muted-foreground pl-5">
                    {!correct && userAns !== null && (
                      <span className="text-destructive">Your answer: {q.options[userAns]?.text} · </span>
                    )}
                    <span className="text-primary font-medium">Correct: {q.options[q.correct]?.text}</span>
                  </p>
                  <p className="text-xs text-muted-foreground pl-5 mt-1 leading-relaxed">{q.explanation}</p>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={retake}
              className="flex-1 py-3 border border-border text-foreground rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors"
            >
              <RotateCcw size={14} /> Try Again
            </button>
            <button
              onClick={() => { setView("list"); setActiveQuiz(null); }}
              className="flex-1 py-3 bg-primary text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
            >
              <Award size={14} /> All Quizzes
            </button>
          </div>
        </div>
      )}
    </>
  );
}
