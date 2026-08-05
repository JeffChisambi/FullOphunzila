import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueries } from "@tanstack/react-query";
import { 
  Play, ChevronRight, Trophy, Zap, CheckCircle, Send, Clock, Bell, BookOpen, ChevronDown
} from "lucide-react";
import { 
  ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar, RadialBarChart, RadialBar 
} from "recharts";

import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { getMyCourses, getMyLevel, getStudyStats, getMyProgress } from "@/lib/api";
import { getCourseStyle } from "@/lib/courseStyles";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { useOutletContext } from "react-router-dom";

import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import SettingsNavIcon from "@/assets/customIcons/dashboardicons/SettingsNavIcon";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";

const promptExamples = [
  "Explain this lesson in Chichewa",
  "Give me examples for this topic",
  "Quiz me on Chapter 3",
];

function firstName(name: string) {
  return name ? name.split(" ")[0] : "Student";
}


export default function Dashboard() {
  const navigate = useNavigate();
  const [aiInput, setAiInput]         = useState("");
  const [studyPeriod, setStudyPeriod] = useState<"monthly" | "weekly">("monthly");
  const { isDark } = useTheme();
  const { user } = useAuth();

  const title = `Hello, ${firstName(user?.name ?? "")}`;

  function handleAiSend() {
    const q = aiInput.trim();
    if (!q) return;
    navigate(`/ai-tutor?q=${encodeURIComponent(q)}`);
    setAiInput("");
  }

  const { data: courses } = useQuery({
    queryKey: ["myCourses", user?.id],
    queryFn: getMyCourses,
    enabled: !!user,
  });

  const { data: myLevel } = useQuery({
    queryKey: ["myLevel", user?.id],
    queryFn: getMyLevel,
    enabled: !!user,
  });

  const studyMonths = studyPeriod === "monthly" ? 6 : 2;
  const { data: studyStats, isLoading: studyLoading } = useQuery({
    queryKey: ["studyStats", user?.id, studyMonths],
    queryFn:  () => getStudyStats(studyMonths),
    enabled:  !!user,
  });

  const hoursData = studyStats ?? [];

  const progressQueries = useQueries({
    queries: (courses ?? []).map((course) => ({
      queryKey: ["progress", user?.id, course.id],
      queryFn: () => getMyProgress(course.id),
      enabled: !!courses && !!user,
    })),
  });

  const coursesWithProgress = (courses ?? []).map((course, i) => {
    const prog = progressQueries[i]?.data;
    const completed = prog?.completedLessons.length ?? 0;
    const total = prog?.totalLessons ?? 0;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const style = getCourseStyle(course.title, i);
    return { ...course, prog, progressPercent: percent, completedCount: completed, totalLessons: total, style };
  });

  const continueCourse = coursesWithProgress.find((c) => c.progressPercent > 0 && !c.prog?.courseComplete)
    ?? coursesWithProgress[0];

  const totalLessonsCompleted = coursesWithProgress.reduce((a, c) => a + c.completedCount, 0);
  const totalAttempts = coursesWithProgress.reduce((a, c) => a + (c.prog?.stats.totalAttempts ?? 0), 0);
  const scoresWithData = coursesWithProgress.filter((c) => (c.prog?.stats.avgScore ?? 0) > 0);
  const overallAvgScore = scoresWithData.length > 0
    ? Math.round(scoresWithData.reduce((a, c) => a + (c.prog?.stats.avgScore ?? 0), 0) / scoresWithData.length)
    : 0;

  const recentCourses = [...coursesWithProgress]
    .filter((c) => c.progressPercent > 0)
    .sort((a, b) => {
      const ta = a.prog?.progress.last_updated ?? "";
      const tb = b.prog?.progress.last_updated ?? "";
      return tb.localeCompare(ta);
    })
    .slice(0, 3);

  const tooltipStyle = {
    borderRadius: 8,
    border: `1px solid ${isDark ? "hsl(222,15%,21%)" : "hsl(220,13%,91%)"}`,
    backgroundColor: isDark ? "hsl(222,18%,13%)" : "#fff",
    color: isDark ? "hsl(220,10%,88%)" : "hsl(220,20%,14%)",
    fontSize: 12,
  };

  const chartAxisColor = isDark ? "hsl(220,10%,52%)" : "hsl(220,10%,46%)";
  const radialBg = isDark ? "hsl(222,15%,18%)" : "hsl(220,14%,96%)";

  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle(title);
    setSubtitle("Let's learn something new today!");
  }, [title, setTitle, setSubtitle]);

  return (
    <>
      <div className="flex flex-1 gap-0">

        {/* -- Centre content -- */}
        <div className="flex-1 p-4 lg:p-6 space-y-5 min-w-0">

          {/* Continue Learning */}
          <section>
            <h2 className="font-heading font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
              <div className="w-5 h-5 flex items-center justify-center bg-primary rounded-md shrink-0">
                <Play size={10} className="text-white fill-current" />
              </div> 
              Continue Learning
            </h2>
            {continueCourse ? (
              <div className="bg-card rounded-xl border border-border p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className={`w-12 h-12 ${continueCourse.style.iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                  {continueCourse.style.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full truncate max-w-[140px]">
                      {continueCourse.title}
                    </span>
                    {continueCourse.prog?.currentLesson && (
                      <span className="text-xs text-muted-foreground">
                        Lesson {continueCourse.prog.currentLesson.lesson_order}
                      </span>
                    )}
                  </div>
                  <p className="font-heading font-semibold text-foreground text-sm mb-2 truncate">
                    {continueCourse.prog?.currentLesson?.title ?? "Start your first lesson"}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${continueCourse.progressPercent}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{continueCourse.progressPercent}% done</span>
                  </div>
                </div>
                {continueCourse.prog?.currentLesson && (
                  <Link
                    to={`/lesson/${continueCourse.prog.currentLesson.id}`}
                    className="shrink-0 bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5"
                  >
                    <Play size={12} className="fill-current" /> {continueCourse.progressPercent > 0 ? "Resume" : "Start"}
                  </Link>
                )}
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  {courses?.length === 0
                    ? "No subjects enrolled yet. Browse subjects to get started."
                    : "Loading your subjects..."}
                </p>
                {courses?.length === 0 && (
                  <Link to="/courses?tab=discover" className="mt-3 inline-flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors">
                    <SubjectsIcon size={14} active /> Browse Subjects
                  </Link>
                )}
              </div>
            )}
          </section>

          {/* My Subjects */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shrink-0">
                  <SubjectsIcon size={18} active color="white" />
                </div>
                My Subjects
              </h2>
              <Link to="/courses" className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5">
                See all <ChevronRight size={12} />
              </Link>
            </div>

            {coursesWithProgress.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">No subjects enrolled yet.</p>
                <Link to="/courses?tab=discover" className="mt-3 inline-flex items-center gap-1.5 text-xs text-primary font-medium hover:underline">
                  Browse & enroll in subjects <ChevronRight size={12} />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                {coursesWithProgress.slice(0, 4).map((s) => (
                  <div key={s.id} className={`bg-card rounded-xl border ${s.style.color} p-3.5 flex flex-col gap-2`}>
                    <div className="flex items-center justify-between">
                      <div className="shrink-0">{s.style.icon}</div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.style.badge}`}>
                        {s.progressPercent}%
                      </span>
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-foreground text-xs leading-tight mb-0.5 truncate">
                        {s.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {s.totalLessons > 0 ? `${s.totalLessons} lessons` : "No lessons yet"}
                      </p>
                    </div>
                    <div className="bg-muted/60 rounded-full h-1.5">
                      <div
                        className="bg-primary h-1.5 rounded-full"
                        style={{ width: s.progressPercent === 0 ? "4px" : `${s.progressPercent}%` }}
                      />
                    </div>
                    {s.progressPercent === 0 ? (
                      <p className="text-xs text-muted-foreground italic">Not started yet</p>
                    ) : (
                      <Link to="/courses" className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5">
                        Open Subject <ChevronRight size={12} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Study Hours */}
            <div className="md:col-span-2 bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shrink-0">
                    <CalendarNavIcon size={18} active color="white" />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-foreground text-sm">Study Hours</h2>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <span className="w-2 h-2 rounded-sm bg-primary/30 inline-block" /> Study
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <span className="w-2 h-2 rounded-sm bg-accent inline-block" /> Exams
                      </span>
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <select
                    value={studyPeriod}
                    onChange={e => setStudyPeriod(e.target.value as "monthly" | "weekly")}
                    className="text-xs text-muted-foreground bg-muted rounded-lg pl-2.5 pr-7 py-1.5 border-0 outline-none cursor-pointer appearance-none"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              {studyLoading ? (
                <div className="h-[140px] flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                </div>
              ) : hoursData.length === 0 ? (
                <div className="h-[140px] flex flex-col items-center justify-center gap-1.5 text-center">
                  <p className="text-xs font-medium text-muted-foreground">No activity yet</p>
                  <p className="text-[11px] text-muted-foreground/70">Complete lessons and quizzes to see your study hours here.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={hoursData} barGap={4} barSize={18}>
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}h`} width={28} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(val, name) => [`${val}h`, name === "study" ? "Study" : "Exams"]} />
                    <Bar dataKey="study" fill="hsl(160,63%,32%)" fillOpacity={0.3} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="exams" fill="hsl(36,95%,54%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Performance */}
            <div className="bg-card rounded-xl border border-border p-4 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shrink-0">
                    <ProgressNavIcon size={18} active color="white" />
                  </div>
                  Performance
                </h2>
                <div className="relative">
                  <select className="text-xs text-muted-foreground bg-muted rounded-lg pl-2 pr-7 py-1.5 border-0 outline-none cursor-pointer appearance-none">
                    <option>Overall</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="relative w-28 h-28">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" startAngle={220} endAngle={-40}
                      data={[{ value: overallAvgScore > 0 ? overallAvgScore : 5, fill: "hsl(160,63%,32%)" }]}>
                      <RadialBar dataKey="value" cornerRadius={6} background={{ fill: radialBg }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-heading font-bold text-foreground text-xl leading-none">
                      {overallAvgScore > 0 ? `${overallAvgScore}%` : "—"}
                    </span>
                    <span className="text-xs text-muted-foreground">Avg Score</span>
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-primary flex items-center gap-1">
                  <Trophy size={12} /> {totalAttempts} quiz attempt{totalAttempts !== 1 ? "s" : ""} total
                </p>
              </div>
            </div>
          </div>

          {/* Quizzes */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shrink-0">
                  <QuizNavIcon size={18} active color="white" />
                </div>
                Quizzes &amp; Performance
              </h2>
            </div>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              {coursesWithProgress.filter((c) => (c.prog?.stats.totalAttempts ?? 0) > 0).length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-muted-foreground">No quiz attempts yet. Start a lesson to take a quiz!</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Subject</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Attempts</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Best Score</th>
                      <th className="px-4 py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {coursesWithProgress
                      .filter((c) => (c.prog?.stats.totalAttempts ?? 0) > 0)
                      .map((c) => (
                        <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span>{c.style.icon}</span>
                              <p className="font-medium text-foreground text-xs truncate max-w-[120px]">{c.title}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <span className="text-xs text-muted-foreground">{c.prog?.stats.totalAttempts}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-muted rounded-full h-1.5 hidden sm:block">
                                <div className="bg-primary h-1.5 rounded-full" style={{ width: `${c.prog?.stats.highestScore ?? 0}%` }} />
                              </div>
                              <span className={`text-xs font-bold ${(c.prog?.stats.highestScore ?? 0) >= 75 ? "text-primary" : "text-accent"}`}>
                                {c.prog?.stats.highestScore ?? 0}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {c.prog?.currentLesson && (
                              <Link
                                to={`/lesson/${c.prog.currentLesson.id}`}
                                className="text-xs font-semibold text-primary border border-primary/30 px-2.5 py-1 rounded-lg hover:bg-primary/5 transition-colors"
                              >
                                Retry
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
              <div className="px-4 py-3 border-t border-border bg-muted/20">
                <Link
                  to="/courses"
                  className="w-full bg-primary text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Zap size={14} className="fill-current" /> Go to My Subjects
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* -- Right panel -- */}
        <aside className="hidden xl:flex flex-col w-64 shrink-0 p-4 space-y-4">

          {/* Profile */}
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ProfileNavIcon size={18} active />
                <span className="font-heading font-semibold text-foreground text-sm">Profile</span>
              </div>
              <Link to="/profile" className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <SettingsNavIcon size={14} />
              </Link>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-2">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center border-4 border-primary/20 overflow-hidden">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <ProfileNavIcon size={40} active color="primary" />
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-card">
                  <CheckCircle size={10} className="text-white" />
                </div>
              </div>
              <p className="font-heading font-bold text-foreground text-sm">{user?.name ?? "Student"}</p>
              <p className="text-xs text-muted-foreground mb-3">
                MSCE Student{myLevel ? ` · ${myLevel.name}` : ""}
              </p>
              <div className="grid grid-cols-3 gap-2 w-full">
                {[
                  { label: "Lessons",  val: String(totalLessonsCompleted) },
                  { label: "Quizzes",  val: String(totalAttempts) },
                  { label: "Subjects", val: String(courses?.length ?? 0) },
                ].map((s) => (
                  <div key={s.label} className="bg-muted/60 rounded-lg py-2 px-1 text-center">
                    <p className="font-heading font-bold text-foreground text-sm">{s.val}</p>
                    <p className="text-xs text-muted-foreground leading-tight">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Tutor */}
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                <AIAvatarNavIcon size={20} active color="white" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground text-sm leading-tight">AI Tutor</p>
                <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Online Now</p>
              </div>
            </div>
            <div className="space-y-1.5 mb-3">
              {promptExamples.map((p, i) => (
                <button key={i} onClick={() => setAiInput(p)}
                  className="w-full text-left text-xs text-muted-foreground bg-muted/60 hover:bg-primary/5 hover:text-primary border border-transparent hover:border-primary/20 px-2.5 py-1.5 rounded-lg transition-colors">
                  "{p}"
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAiSend()}
                placeholder="Ask anything..."
                className="flex-1 bg-muted rounded-lg px-2.5 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-primary/30 transition-colors"
              />
              <button
                onClick={handleAiSend}
                disabled={!aiInput.trim()}
                className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center hover:bg-primary/90 transition-colors shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send size={14} className="text-white" />
              </button>
            </div>
          </div>

          {/* Recent Courses */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-1.5 mb-3">
              <Clock className="text-primary" /> Recent Activity
            </h2>
            {recentCourses.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No activity yet. Start a lesson!</p>
            ) : (
              <div className="space-y-2.5">
                {recentCourses.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <div className={`w-8 h-8 ${c.style.iconBg} rounded-lg flex items-center justify-center shrink-0 mt-0.5`}>
                      {c.style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground leading-tight line-clamp-1">{c.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {c.completedCount} lesson{c.completedCount !== 1 ? "s" : ""} completed
                      </p>
                    </div>
                    {c.prog?.currentLesson && (
                      <a
                        href={`/lesson/${c.prog.currentLesson.id}`}
                        className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-white transition-colors shrink-0 mt-0.5 group"
                      >
                        <Play size={11} className="text-primary group-hover:text-white" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications placeholder */}
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-1.5">
                <Bell size={14} className="text-primary" /> Announcements
              </h2>
            </div>
            <div className="flex flex-col items-center justify-center py-4 text-center">
              <Bell className="w-8 h-8 text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground">No announcements right now. Check back later!</p>
            </div>
          </div>

        </aside>
      </div>
    </>
  );
}
