import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, XCircle, RefreshCw, ArrowRight, Trophy, Loader2, HelpCircle } from "lucide-react";
import { getQuizByLesson, submitAttempt, type AttemptResult } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface Props {
  lessonId: string;
  courseId: string;
  onPassed: (result: AttemptResult) => void;
}

const SELF_ASSESSMENT = [
  {
    id: 1,
    question: "I can explain the main concept of this lesson in my own words.",
    options: ["Strongly agree (25 pts)", "Agree (20 pts)", "Unsure (10 pts)", "Disagree (0 pts)"],
    scores: [25, 20, 10, 0],
  },
  {
    id: 2,
    question: "I understand the key terms and definitions introduced in this lesson.",
    options: ["Strongly agree (25 pts)", "Agree (20 pts)", "Unsure (10 pts)", "Disagree (0 pts)"],
    scores: [25, 20, 10, 0],
  },
  {
    id: 3,
    question: "I can apply what I learned to solve a related problem.",
    options: ["Strongly agree (25 pts)", "Agree (20 pts)", "Unsure (10 pts)", "Disagree (0 pts)"],
    scores: [25, 20, 10, 0],
  },
  {
    id: 4,
    question: "I feel ready to move on to the next lesson.",
    options: ["Strongly agree (25 pts)", "Agree (20 pts)", "Unsure (10 pts)", "Disagree (0 pts)"],
    scores: [25, 20, 10, 0],
  },
];

type QuizPhase = "idle" | "answering" | "submitting" | "result";
type QuizQuestion = {
  id: string | number;
  question: string;
  options: string[];
  scores?: number[];
  correctIndex?: number;
};

export default function EndOfLessonQuiz({ lessonId, courseId, onPassed }: Props) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<QuizPhase>("idle");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  void courseId;

  const { data: quizData, isLoading: quizLoading } = useQuery({
    queryKey: ["lesson-quiz", lessonId],
    queryFn: () => getQuizByLesson(lessonId),
    enabled: !!lessonId,
    staleTime: 30_000,
  });

  const hasBackendQuiz = !!quizData?.quiz && (quizData?.questions?.length ?? 0) > 0;

  const quizQuestions = useMemo<QuizQuestion[]>(
    () =>
      hasBackendQuiz
        ? (quizData?.questions ?? []).map((question) => ({
            id: question.id,
            question: question.text,
            options: Array.isArray(question.options) ? question.options : [],
            correctIndex: question.correct_index,
          }))
        : SELF_ASSESSMENT.map((question) => ({
            id: question.id,
            question: question.question,
            options: question.options,
            scores: question.scores,
          })),
    [hasBackendQuiz, quizData]
  );

  const answeredCount = Object.keys(answers).length;
  const allAnswered = quizQuestions.length > 0 && quizQuestions.every((q) => answers[String(q.id)] !== undefined);

  const calculatedScore = useMemo(() => {
    if (!allAnswered) return 0;

    if (hasBackendQuiz) {
      const correct = quizQuestions.filter(
        (q) => q.correctIndex !== undefined && answers[String(q.id)] === q.correctIndex
      ).length;
      return Math.round((correct / quizQuestions.length) * 100);
    }

    return quizQuestions.reduce((sum, q) => {
      const selectedIndex = answers[String(q.id)];
      return sum + (q.scores?.[selectedIndex] ?? 0);
    }, 0);
  }, [allAnswered, answers, hasBackendQuiz, quizQuestions]);

  async function handleSubmit() {
    if (!allAnswered) return;
    setPhase("submitting");
    setError(null);

    try {
      const res = await submitAttempt(lessonId, calculatedScore);
      setResult(res);
      setPhase("result");
      if (res.passed) onPassed(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit quiz. Please try again.");
      setPhase("answering");
    }
  }

  function handleRetry() {
    setAnswers({});
    setResult(null);
    setError(null);
    setPhase("answering");
  }

  if (phase === "idle") {
    return (
      <div className="bg-card rounded-xl border border-border p-6 flex flex-col items-center gap-4 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
          <HelpCircle size={28} className="text-amber-500" />
        </div>
        <div>
          <h3 className="font-heading font-semibold text-foreground mb-1">End-of-Lesson Assessment</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasBackendQuiz ? (
              <>
                Answer {quizQuestions.length} lesson question{quizQuestions.length === 1 ? "" : "s"}. Score{" "}
                <span className="font-semibold text-foreground">{quizData?.quiz?.pass_score ?? 80}% or higher</span>{" "}
                to unlock the next lesson.
              </>
            ) : (
              <>
                Answer 4 self-assessment questions. Score{" "}
                <span className="font-semibold text-foreground">80% or higher</span> to unlock the next lesson.
              </>
            )}
          </p>
        </div>
        <button
          onClick={() => setPhase("answering")}
          className="bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Start Quiz
        </button>
      </div>
    );
  }

  if (phase === "answering" || phase === "submitting") {
    if (quizLoading) {
      return (
        <div className="bg-card rounded-xl border border-border p-6 flex items-center justify-center gap-3 text-sm text-muted-foreground">
          <Loader2 size={16} className="animate-spin" />
          Loading quiz...
        </div>
      );
    }

    return (
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-semibold text-foreground">End-of-Lesson Assessment</h3>
          <span className="text-xs text-muted-foreground">
            {answeredCount}/{quizQuestions.length} answered
          </span>
        </div>

        <div className="bg-muted/60 rounded-full h-1.5">
          <div
            className="bg-primary h-1.5 rounded-full transition-all"
            style={{ width: `${quizQuestions.length === 0 ? 0 : (answeredCount / quizQuestions.length) * 100}%` }}
          />
        </div>

        <div className="space-y-5">
          {quizQuestions.map((question, qi) => (
            <div key={question.id} className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                <span className="text-primary font-bold mr-2">{qi + 1}.</span>
                {question.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {question.options.map((option, oi) => (
                  <button
                    key={oi}
                    onClick={() => setAnswers((prev) => ({ ...prev, [String(question.id)]: oi }))}
                    className={`text-left text-xs px-3 py-2 rounded-lg border transition-all ${
                      answers[String(question.id)] === oi
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:bg-muted/60"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-500 flex items-center gap-1.5">
            <XCircle size={14} /> {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={!allAnswered || phase === "submitting"}
          className="w-full bg-primary text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {phase === "submitting" ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Submitting...
            </>
          ) : (
            "Submit Assessment"
          )}
        </button>
      </div>
    );
  }

  if (phase === "result" && result) {
    const passed = result.passed;
    return (
      <div className="bg-card rounded-xl border border-border p-6 flex flex-col items-center gap-5 text-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center ${passed ? "bg-primary/10" : "bg-red-50 dark:bg-red-950/30"}`}>
          {passed ? <Trophy size={36} className="text-primary" /> : <XCircle size={36} className="text-red-500" />}
        </div>

        <div>
          <p className="text-3xl font-heading font-bold text-foreground mb-1">{result.score}%</p>
          <p className={`text-sm font-semibold ${passed ? "text-primary" : "text-red-500"}`}>
            {passed ? "Passed!" : "Not quite - keep trying!"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{result.message}</p>
        </div>

        <div className="w-full max-w-xs">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>0%</span>
            <span className="text-primary font-medium">Pass: {result.passThreshold}%</span>
            <span>100%</span>
          </div>
          <div className="bg-muted/60 rounded-full h-2 relative">
            <div
              className={`h-2 rounded-full transition-all ${passed ? "bg-primary" : "bg-red-400"}`}
              style={{ width: `${result.score}%` }}
            />
            <div className="absolute top-0 h-2 w-0.5 bg-primary/60" style={{ left: `${result.passThreshold}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          <button
            onClick={handleRetry}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw size={13} /> Try Again
          </button>

          {passed && result.nextLesson && (
            <button
              onClick={() => navigate(`/lesson/${result.nextLesson!.id}`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Next Lesson <ArrowRight size={14} />
            </button>
          )}

          {passed && !result.nextLesson && (
            <div className="flex items-center gap-1.5 text-sm text-primary font-semibold">
              <CheckCircle size={15} /> Course Complete!
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
