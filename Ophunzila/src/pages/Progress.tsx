import { useEffect } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { Link, useOutletContext } from "react-router-dom";
import { 
  Trophy, BookOpen, ChevronRight, Play, Zap, Clock, Award 
} from "lucide-react";
import { ResponsiveContainer, RadialBarChart, RadialBar } from "recharts";

import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { getMyCourses, getMyProgress } from "@/lib/api";
import { getCourseStyle } from "@/lib/courseStyles";

import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";

function firstName(name: string) {
  return name ? name.split(" ")[0] : "there";
}

export default function Progress() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("My Progress");
    setSubtitle("Track your MSCE learning journey");
  }, [setTitle, setSubtitle]);
  const radialBg = isDark ? "hsl(222,15%,18%)" : "hsl(220,14%,96%)";

  const { data: rawCourses, isLoading } = useQuery({
    queryKey: ["myCourses", user?.id],
    queryFn: getMyCourses,
    enabled: !!user,
  });

  const progressQueries = useQueries({
    queries: (rawCourses ?? []).map((course) => ({
      queryKey: ["progress", user?.id, course.id],
      queryFn: () => getMyProgress(course.id),
      enabled: !!rawCourses && !!user,
    })),
  });

  const courses = (rawCourses ?? []).map((course, i) => {
    const prog = progressQueries[i]?.data;
    const completed = prog?.completedLessons.length ?? 0;
    const total = prog?.totalLessons ?? 0;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const style = getCourseStyle(course.title, i);
    return { ...course, prog, progressPercent: percent, completedCount: completed, totalLessons: total, style };
  });

  const progressLoading = progressQueries.some((q) => q.isLoading);

  // Derived stats
  const totalLessonsCompleted = courses.reduce((a, c) => a + c.completedCount, 0);
  const totalLessonsAll       = courses.reduce((a, c) => a + c.totalLessons, 0);
  const totalAttempts         = courses.reduce((a, c) => a + (c.prog?.stats.totalAttempts ?? 0), 0);
  const scoresWithData        = courses.filter((c) => (c.prog?.stats.avgScore ?? 0) > 0);
  const overallAvgScore       = scoresWithData.length > 0
    ? Math.round(scoresWithData.reduce((a, c) => a + (c.prog?.stats.avgScore ?? 0), 0) / scoresWithData.length)
    : 0;

  const coursesWithProgress = courses.filter((c) => c.progressPercent > 0 || c.completedCount > 0);
  const overallPercent = courses.length > 0
    ? Math.round(courses.reduce((a, c) => a + c.progressPercent, 0) / courses.length)
    : 0;

  // Recent lessons (current lesson from each in-progress course)
  const recentLessons = courses
    .filter((c) => c.prog?.currentLesson)
    .sort((a, b) => {
      const ta = a.prog?.progress.last_updated ?? "";
      const tb = b.prog?.progress.last_updated ?? "";
      return tb.localeCompare(ta);
    })
    .slice(0, 3);

  // Milestones based on real data
  const milestones: { id: number; label: string; icon: string; color: string }[] = [];
  if (totalLessonsCompleted >= 1) {
    milestones.push({ id: 1, label: `Completed your first lesson — great start!`, icon: "🏆", color: "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800/30" });
  }
  if (totalLessonsCompleted >= 5) {
    milestones.push({ id: 2, label: `Completed ${totalLessonsCompleted} lessons — keep it up!`, icon: "📚", color: "bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-800/30" });
  }
  if (overallAvgScore >= 75) {
    milestones.push({ id: 3, label: `Averaging ${overallAvgScore}% on quizzes — excellent work!`, icon: "⭐", color: "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/40 dark:border-yellow-800/30" });
  }
  if (courses.some((c) => c.progressPercent === 100)) {
    milestones.push({ id: 4, label: "Completed a full subject — amazing!", icon: "🎓", color: "bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-800/30" });
  }

  const hasProgress = coursesWithProgress.length > 0 || totalAttempts > 0;

  if (isLoading || progressLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto">

        {hasProgress ? (
          <>
            {/* -- 1. Overall Progress -- */}
            <section className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-2 mb-4">
                <ProgressNavIcon size={18} active />
                <h2 className="font-heading font-semibold text-foreground text-sm">Overall Progress</h2>
              </div>

              <div className="flex items-end justify-between mb-2">
                <span className="font-heading font-bold text-foreground text-4xl leading-none">
                  {overallPercent}%
                </span>
                <span className="text-xs text-muted-foreground mb-1">of total completion</span>
              </div>

              <div className="w-full bg-muted rounded-full h-5 overflow-hidden">
                <div
                  className="h-5 rounded-full transition-all duration-700 shadow-inner"
                  style={{
                    width: `${Math.max(overallPercent, overallPercent > 0 ? 2 : 0)}%`,
                    background: "linear-gradient(90deg, #0d7f73, #1dbb8d)",
                  }}
                />
              </div>

              <p className="mt-3 text-xs text-primary font-medium flex items-center gap-1.5">
                <Trophy size={13} className="fill-current" />
                You're {overallPercent}% closer to MSCE success! Keep it up, {firstName(user?.name ?? "")}!
              </p>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-border">
                {[
                  {
                    label: "Subjects Enrolled",
                    value: String(courses.length),
                    icon: SubjectsIcon,
                    color: "text-blue-600 dark:text-blue-400",
                    bg: "bg-blue-50 dark:bg-blue-950/40",
                  },
                  {
                    label: "Lessons Completed",
                    value: `${totalLessonsCompleted}/${totalLessonsAll}`,
                    icon: AIAvatarNavIcon,
                    color: "text-primary",
                    bg: "bg-primary/10",
                  },
                  {
                    label: "Quizzes Taken",
                    value: String(totalAttempts),
                    icon: QuizNavIcon,
                    color: "text-accent",
                    bg: "bg-accent/10",
                  },
                  {
                    label: "Avg. Quiz Score",
                    value: overallAvgScore > 0 ? `${overallAvgScore}%` : "—",
                    icon: ProfileNavIcon,
                    color: "text-purple-600 dark:text-purple-400",
                    bg: "bg-purple-50 dark:bg-purple-950/40",
                  },
                ].map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${stat.bg}`}>
                      <stat.icon size={22} active />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-foreground text-lg leading-none">
                        {stat.value}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight uppercase tracking-wider font-bold">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* -- 2. Course Progress Cards -- */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                  <BookOpen size={15} className="text-primary" /> Subject Progress
                </h2>
                <Link
                  to="/courses"
                  className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5"
                >
                  All subjects <ChevronRight size={13} />
                </Link>
              </div>

              {courses.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-sm text-muted-foreground">No subjects enrolled yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className={`bg-card rounded-xl border ${course.style.color} p-4 flex flex-col gap-3`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 ${course.style.iconBg}`}>
                          {course.style.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-semibold text-foreground text-sm truncate">
                            {course.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {course.completedCount} of {course.totalLessons} lessons
                          </p>
                        </div>
                        <span className="text-sm font-bold text-foreground shrink-0">
                          {course.progressPercent}%
                        </span>
                      </div>

                      <div className="w-full bg-muted/60 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-500"
                          style={{
                            width: course.progressPercent === 0 ? "3px" : `${course.progressPercent}%`,
                            background:
                              course.progressPercent === 0
                                ? "hsl(220,10%,75%)"
                                : `linear-gradient(90deg, ${course.style.barColor}, hsl(160,55%,45%))`,
                          }}
                        />
                      </div>

                      {course.prog?.currentLesson ? (
                        <Link
                          to={`/lesson/${course.prog.currentLesson.id}`}
                          className="text-xs font-semibold text-center bg-primary/10 hover:bg-primary hover:text-white text-primary py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Play size={11} /> Continue Learning
                        </Link>
                      ) : (
                        <Link
                          to="/courses"
                          className="text-xs font-semibold text-center bg-muted hover:bg-primary hover:text-white text-muted-foreground py-2 rounded-lg transition-colors"
                        >
                          {course.prog?.courseComplete ? "Subject Complete!" : "Start Subject"}
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* -- 3. Quiz Performance -- */}
            <section>
              <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2 mb-3">
                <Zap size={15} className="text-primary" /> Quiz Performance
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-card rounded-xl border border-border p-3 flex flex-col items-center gap-2"
                  >
                    <div className="relative w-[76px] h-[76px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart
                          cx="50%"
                          cy="50%"
                          innerRadius="70%"
                          outerRadius="100%"
                          startAngle={220}
                          endAngle={-40}
                          data={[{
                            value: (course.prog?.stats.avgScore ?? 0) > 0 ? course.prog!.stats.avgScore : 5,
                            fill: course.style.barColor,
                          }]}
                        >
                          <RadialBar
                            dataKey="value"
                            cornerRadius={4}
                            background={{ fill: radialBg }}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        {(course.prog?.stats.avgScore ?? 0) > 0 ? (
                          <>
                            <span className="font-heading font-bold text-foreground text-sm leading-none">
                              {course.prog!.stats.avgScore}%
                            </span>
                            <span className="text-muted-foreground leading-none mt-0.5" style={{ fontSize: 9 }}>
                              avg
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-base">—</span>
                        )}
                      </div>
                    </div>

                    <div className="text-center w-full">
                      <p className="font-heading font-semibold text-foreground text-xs leading-tight truncate">
                        {course.title.split(" ")[0]}
                      </p>
                      <p className="text-muted-foreground leading-tight" style={{ fontSize: 10 }}>
                        {(course.prog?.stats.totalAttempts ?? 0) === 0
                          ? "No quizzes yet"
                          : `${course.prog!.stats.totalAttempts} attempt${course.prog!.stats.totalAttempts !== 1 ? "s" : ""}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* -- 4. Recent Activity & Milestones -- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Recent Lessons */}
              <div className="bg-card rounded-xl border border-border p-4">
                <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2 mb-3">
                  <Clock size={15} className="text-primary" /> Current Lessons
                </h2>
                {recentLessons.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No active lessons yet.</p>
                ) : (
                  <div className="space-y-3">
                    {recentLessons.map((c) => (
                      <div key={c.id} className="flex items-center gap-3">
                        <div className={`w-9 h-9 ${c.style.iconBg} rounded-lg flex items-center justify-center text-lg shrink-0`}>
                          {c.style.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground leading-tight line-clamp-1">
                            {c.prog!.currentLesson!.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {c.title}
                          </p>
                        </div>
                        <Link
                          to={`/lesson/${c.prog!.currentLesson!.id}`}
                          className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary transition-colors group shrink-0"
                        >
                          <Play size={11} className="text-primary group-hover:text-white" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Milestones */}
              <div className="bg-card rounded-xl border border-border p-4">
                <h2 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2 mb-3">
                  <Award size={15} className="text-primary" /> Milestones &amp; Badges
                </h2>
                {milestones.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <div className="text-2xl mb-1">🎯</div>
                    <p className="text-xs text-muted-foreground">Complete lessons to earn milestones!</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {milestones.map((m) => (
                      <div
                        key={m.id}
                        className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 ${m.color}`}
                      >
                        <span className="text-xl shrink-0">{m.icon}</span>
                        <p className="text-xs font-medium text-foreground leading-snug">{m.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* -- Empty State -- */
          <div className="flex flex-col items-center justify-center py-24 text-center px-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-4xl mb-5">
              📚
            </div>
            <h2 className="font-heading font-bold text-foreground text-xl mb-2">No progress yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs leading-relaxed">
              Start your first lesson to see your progress here. Every step gets you closer to MSCE success!
            </p>
            <Link
              to="/courses"
              className="bg-primary text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <BookOpen size={15} /> Browse Subjects
            </Link>
          </div>
        )}
    </div>
  );
}
