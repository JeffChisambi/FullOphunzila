import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";
import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Search, Filter, Play, ChevronRight, Clock, BookOpen,
  CheckCircle, Lock, Zap, ChevronDown, LayoutGrid, List, Star,
  Compass, PlusCircle, MinusCircle, Info
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { useOutletContext } from "react-router-dom";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";
import DiscoverIcon from "@/assets/customIcons/dashboardicons/DiscoverIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";

import { 
  getMyCourses, getMyProgress, getLessonsByCourse, getAllCourses, 
  ensureCourseSelection, getMyLevel, getLevels, ApiCourse, ProgressResponse, ApiLesson 
} from "@/lib/api";
import { getCourseStyle, CourseStyle } from "@/lib/courseStyles";

/* -- Types -- */
type CourseWithMeta = ApiCourse & {
  style: CourseStyle;
  prog: ProgressResponse | undefined;
  progressPercent: number;
  completedCount: number;
};

const FILTERS  = ["All", "In Progress", "Completed", "Not Started"];

function progressStatus(p: number) {
  if (p === 100) return { label: "Completed",   cls: "bg-primary/10 text-primary" };
  if (p > 0)    return { label: "In Progress", cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" };
  return            { label: "Not Started", cls: "bg-muted text-muted-foreground" };
}

/* -- Lesson row -- */
const LessonRow = memo(function LessonRow({ lesson, completedIds }: { lesson: ApiLesson; completedIds: string[] }) {
  const navigate = useNavigate();
  const completed = completedIds.includes(lesson.id);
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
        completed ? "bg-primary/15" : "bg-muted"
      }`}>
        {completed
          ? <CheckCircle size={12} className="text-primary" />
          : <Play size={9} className="text-muted-foreground" />}
      </div>
      <span className={`flex-1 text-xs leading-snug min-w-0 truncate ${completed ? "text-muted-foreground" : "text-foreground"}`}>
        {lesson.title}
      </span>
      {!completed && (
        <button
          onClick={() => navigate(`/lesson/${lesson.id}`)}
          className="text-xs text-primary font-medium hover:underline shrink-0"
        >
          Open
        </button>
      )}
    </div>
  );
});

/* -- Expandable lessons panel -- */
const LessonsPanel = memo(function LessonsPanel({ courseId, completedIds }: { courseId: string; completedIds: string[] }) {
  const { data: lessons, isLoading } = useQuery({
    queryKey: ["lessons", courseId],
    queryFn: () => getLessonsByCourse(courseId),
  });

  if (isLoading) {
    return <p className="text-xs text-muted-foreground py-2">Loading lessons...</p>;
  }
  if (!lessons || lessons.length === 0) {
    return <p className="text-xs text-muted-foreground py-2">No lessons available yet.</p>;
  }
  return (
    <>
      {lessons.map((l) => (
        <LessonRow key={l.id} lesson={l} completedIds={completedIds} />
      ))}
    </>
  );
});

/* -- Course card (grid) -- */
const GridCard = memo(function GridCard({ course }: { course: CourseWithMeta }) {
  const [expanded, setExpanded] = useState(false);
  const status = progressStatus(course.progressPercent);
  const currentLesson = course.prog?.currentLesson;

  return (
    <div className={`bg-card rounded-xl border ${course.style.color} flex flex-col`}>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className={`w-11 h-11 rounded-xl ${course.style.iconBg} flex items-center justify-center shrink-0`}>
            {course.style.icon}
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${status.cls}`}>
            {status.label}
          </span>
        </div>

        <p className="font-heading font-semibold text-foreground text-sm mb-1 leading-snug">{course.title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
          {course.description ?? "No description available."}
        </p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 flex-wrap">
          <span className="flex items-center gap-1">
            <BookOpen size={11} /> {course.prog?.totalLessons ?? 0} lessons
          </span>
          {course.prog && course.prog.progress.last_updated && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> {new Date(course.prog.progress.last_updated).toLocaleDateString()}
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
            {course.level_name ?? "MSCE"}
          </span>
        </div>

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">{course.completedCount}/{course.prog?.totalLessons ?? 0} done</span>
            <span className="text-xs font-semibold text-foreground">{course.progressPercent}%</span>
          </div>
          <div className="bg-muted/60 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${Math.max(course.progressPercent, 0)}%` }} />
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 pt-3 border-t border-border/50 flex items-center gap-2">
        {currentLesson ? (
          <a
            href={`/lesson/${currentLesson.id}`}
            className="flex-1 text-xs font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 bg-primary text-white hover:bg-primary/90"
          >
            <Play size={12} /> {course.progressPercent > 0 ? "Resume" : "Start"}
          </a>
        ) : (
          <span className="flex-1 text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-muted text-muted-foreground cursor-default">
            <CheckCircle size={12} /> {course.prog?.courseComplete ? "All Done!" : "No lessons yet"}
          </span>
        )}
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2.5 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground shrink-0"
        >
          <ChevronDown size={14} className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>

      {expanded && (
        <div className="border-t border-border bg-muted/30 px-4 py-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Lessons</p>
          <LessonsPanel courseId={course.id} completedIds={course.prog?.completedLessons ?? []} />
        </div>
      )}
    </div>
  );
});

/* -- Course card (list) -- */
const ListCard = memo(function ListCard({ course }: { course: CourseWithMeta }) {
  const [expanded, setExpanded] = useState(false);
  const status = progressStatus(course.progressPercent);
  const currentLesson = course.prog?.currentLesson;

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="flex items-center gap-3 p-3.5">
        <div className={`w-11 h-11 rounded-xl ${course.style.iconBg} flex items-center justify-center shrink-0`}>
          {course.style.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <p className="font-heading font-semibold text-foreground text-xs leading-tight truncate">{course.title}</p>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${status.cls}`}>
              {status.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {course.completedCount}/{course.prog?.totalLessons ?? 0}
            </span>
          </div>
          <div className="mt-2 bg-muted/60 rounded-full h-1.5">
            <div className="bg-primary h-1.5 rounded-full" style={{ width: `${Math.max(course.progressPercent, 0)}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {currentLesson && (
            <a
              href={`/lesson/${currentLesson.id}`}
              className="bg-primary text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1"
            >
              <Play size={11} />
              <span className="hidden sm:inline">{course.progressPercent > 0 ? "Resume" : "Start"}</span>
            </a>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground"
          >
            <ChevronDown size={15} className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border bg-muted/30 px-4 py-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Lessons</p>
          <LessonsPanel courseId={course.id} completedIds={course.prog?.completedLessons ?? []} />
        </div>
      )}
    </div>
  );
});

/* -- Page -- */
export default function Courses() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as "my" | "discover") || "my";
  const [activeTab, setActiveTab] = useState<"my" | "discover">(initialTab);
  
  const handleTabChange = (tab: "my" | "discover") => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };
  const [query, setQuery]     = useState("");
  const [subject, setSubject] = useState("All");
  const [filter, setFilter]   = useState("All");
  const [view, setView]       = useState<"grid" | "list">("list");
  const [selectedDiscoverLevelId, setSelectedDiscoverLevelId] = useState<string | "all">("all");

  const debouncedQuery = useDebounce(query, 250);

  const { data: levels } = useQuery({
    queryKey: ["levels", user?.id],
    queryFn: getLevels,
    enabled: !!user,
  });

  const { data: myLevel } = useQuery({
    queryKey: ["myLevel", user?.id],
    queryFn: getMyLevel,
    enabled: !!user,
  });

  useEffect(() => {
    if (myLevel && selectedDiscoverLevelId === "all") {
      setSelectedDiscoverLevelId(myLevel.id);
    }
  }, [myLevel, selectedDiscoverLevelId]);

  const { data: rawCourses, isLoading: isMyCoursesLoading } = useQuery({
    queryKey: ["myCourses", user?.id],
    queryFn: getMyCourses,
    enabled: !!user,
  });

  const { data: discoverCourses, isLoading: isDiscoverLoading } = useQuery({
    queryKey: ["discoverCourses", user?.id, selectedDiscoverLevelId],
    queryFn: () => getAllCourses(selectedDiscoverLevelId === "all" ? undefined : selectedDiscoverLevelId),
    enabled: !!user && activeTab === "discover",
  });

  const enrollMutation = useMutation({
    mutationFn: ({ id, selected }: { id: string; selected: boolean }) => ensureCourseSelection(id, selected),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myCourses"] });
      queryClient.invalidateQueries({ queryKey: ["discoverCourses"] });
      toast.success("Subject list updated!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update enrollment. You may need to be enrolled in the matching level first.");
    }
  });

  const isLoading = activeTab === "my" ? isMyCoursesLoading : isDiscoverLoading;
  const currentRaw = activeTab === "my" ? (rawCourses ?? []) : (discoverCourses ?? []);

  const progressQueries = useQueries({
    queries: (activeTab === "my" ? currentRaw : []).map((course) => ({
      queryKey: ["progress", user?.id, course.id],
      queryFn: () => getMyProgress(course.id),
      enabled: activeTab === "my" && !!user,
    })),
  });

  const courses = useMemo<CourseWithMeta[]>(() =>
    currentRaw.map((course, i) => {
      const prog = activeTab === "my" ? progressQueries[i]?.data : undefined;
      const completed = prog?.completedLessons.length ?? 0;
      const total = prog?.totalLessons ?? 0;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...course,
        style: getCourseStyle(course.title, i),
        prog,
        progressPercent: percent,
        completedCount: completed,
      };
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [currentRaw, progressQueries.map((q) => q.dataUpdatedAt).join(","), activeTab]);

  const subjects = useMemo(() => {
    const unique = ["All", ...Array.from(new Set((rawCourses ?? []).map((c) => c.title.split(" ")[0])))];
    return unique;
  }, [rawCourses]);

  const filtered = useMemo(() => courses.filter((c) => {
    const q = debouncedQuery.toLowerCase();
    const matchQuery   = c.title.toLowerCase().includes(q);
    const matchSubject = subject === "All" || c.title.startsWith(subject);
    const matchFilter  =
      filter === "In Progress" ? c.progressPercent > 0 && c.progressPercent < 100 :
      filter === "Completed"   ? c.progressPercent === 100 :
      filter === "Not Started" ? c.progressPercent === 0 : true;
    return matchQuery && matchSubject && matchFilter;
  }), [courses, debouncedQuery, subject, filter]);

  const recentCourses = [...courses]
    .filter((c) => c.progressPercent > 0)
    .sort((a, b) => {
      const ta = a.prog?.progress.last_updated ?? "";
      const tb = b.prog?.progress.last_updated ?? "";
      return tb.localeCompare(ta);
    })
    .slice(0, 3);

  const inProgressCount  = courses.filter((c) => c.progressPercent > 0 && c.progressPercent < 100).length;
  const completedCount   = courses.filter((c) => c.progressPercent === 100).length;
  const scoresWithData   = courses.filter((c) => (c.prog?.stats.avgScore ?? 0) > 0);
  const avgScore = scoresWithData.length > 0
    ? Math.round(scoresWithData.reduce((a, c) => a + (c.prog?.stats.avgScore ?? 0), 0) / scoresWithData.length)
    : 0;

  const hasFilters = debouncedQuery !== "" || subject !== "All" || filter !== "All";
  const clearAll   = useCallback(() => { setQuery(""); setSubject("All"); setFilter("All"); }, []);

  const nextCourse = courses.find((c) => c.progressPercent > 0 && !c.prog?.courseComplete);
  const nextLesson = nextCourse?.prog?.currentLesson;

  const { setTitle, setSubtitle, setOnSearch } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("My Subjects");
    setSubtitle("All your enrolled subjects");
    setOnSearch(() => setQuery);
    return () => setOnSearch(undefined);
  }, [setTitle, setSubtitle, setOnSearch]);

  return (
    <>
      <div className="w-full min-w-0">
        <div className="p-3 sm:p-4 lg:p-6 space-y-5">

          {/* Tab Switcher */}
          <div className="flex items-center gap-1 bg-card/50 border border-border p-1 rounded-xl w-fit">
            <button
              onClick={() => handleTabChange("my")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "my"
                  ? "bg-primary text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <SubjectsIcon size={16} active={activeTab === "my"} /> My Subjects
            </button>
            <button
              onClick={() => handleTabChange("discover")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "discover"
                  ? "bg-primary text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <DiscoverIcon size={16} active={activeTab === "discover"} /> Discover
            </button>
          </div>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
            <ChevronRight size={11} />
            <span className="text-foreground font-medium">Subjects</span>
          </nav>

          {/* Mobile search */}
          <div className="md:hidden flex items-center gap-2 bg-card rounded-xl border border-border px-3 py-2.5">
            <Search size={14} className="text-muted-foreground shrink-0" />
            <input
              className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              placeholder="Search subjects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {[
              { label: "Enrolled",    value: courses.length,  icon: SubjectsIcon,     color: "text-primary"    },
              { label: "In Progress", value: inProgressCount, icon: ProgressNavIcon, color: "text-amber-500"  },
              { label: "Completed",   value: completedCount,  icon: AIAvatarNavIcon, color: "text-primary"    },
              { label: "Avg Score",   value: avgScore > 0 ? `${avgScore}%` : "—", icon: QuizNavIcon, color: "text-yellow-500" },
            ].map((s) => (
              <div key={s.label} className="bg-card rounded-xl border border-border p-3 flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <s.icon size={22} active />
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-bold text-foreground text-base leading-none">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider font-bold truncate">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Recently accessed */}
          {recentCourses.length > 0 && (
            <section>
              <h2 className="font-heading font-semibold text-foreground text-sm mb-2.5 flex items-center gap-1.5">
                <Clock size={14} className="text-primary" /> Recently Accessed
              </h2>
              <div className="flex flex-col gap-2 sm:grid sm:grid-cols-3">
                {recentCourses.map((c) => (
                  <div key={c.id} className="bg-card rounded-xl border border-border p-3 flex items-center gap-3">
                    <div className={`w-9 h-9 ${c.style.iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                      {c.style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground leading-tight truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {c.completedCount} lesson{c.completedCount !== 1 ? "s" : ""} done
                      </p>
                    </div>
                    {c.prog?.currentLesson && (
                      <a
                        href={`/lesson/${c.prog.currentLesson.id}`}
                        className="w-8 h-8 bg-primary/10 hover:bg-primary rounded-lg flex items-center justify-center transition-colors shrink-0 group"
                      >
                        <Play size={12} className="text-primary group-hover:text-white" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* -- Filters row -- */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 w-full">
              {subjects.map((s) => (
                <button
                  key={s}
                  onClick={() => setSubject(s)}
                  className={`whitespace-nowrap text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors shrink-0 ${
                    subject === s
                      ? "bg-primary text-white border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full sm:w-auto text-xs text-muted-foreground bg-card border border-border rounded-lg pl-3 pr-7 py-2 outline-none cursor-pointer appearance-none"
                >
                  {FILTERS.map((f) => <option key={f}>{f}</option>)}
                </select>
                <Filter size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>

              {activeTab === "discover" && (
                <div className="relative flex-1 sm:flex-none">
                  <select
                    value={selectedDiscoverLevelId}
                    onChange={(e) => setSelectedDiscoverLevelId(e.target.value)}
                    className="w-full sm:w-auto text-xs text-primary font-semibold bg-primary/5 border border-primary/20 rounded-lg pl-3 pr-7 py-2 outline-none cursor-pointer appearance-none"
                  >
                    <option value="all">All Levels</option>
                    {levels?.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} {l.id === myLevel?.id ? "(Your Level)" : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
                </div>
              )}

              <div className="flex items-center border border-border rounded-lg overflow-hidden bg-card shrink-0">
                <button
                  onClick={() => setView("grid")}
                  className={`p-2 transition-colors ${view === "grid" ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted"}`}
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setView("list")}
                  className={`p-2 transition-colors ${view === "list" ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted"}`}
                >
                  <List size={14} />
                </button>
              </div>

              {hasFilters && (
                <button onClick={clearAll} className="text-xs text-primary hover:underline shrink-0">Clear</button>
              )}
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="py-12 text-center">
              <p className="text-sm text-muted-foreground">Loading your courses...</p>
            </div>
          )}

          {/* Result count */}
          {!isLoading && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{filtered.length}</span> subject{filtered.length !== 1 ? "s" : ""}
              {query && <> matching "<span className="text-primary">{query}</span>"</>}
            </p>
          )}

          {/* Course list / grid */}
          {!isLoading && filtered.length > 0 && (
            <div className={
              view === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
                : "flex flex-col gap-2.5"
            }>
              {filtered.map((course) => (
                <div key={course.id} className="relative group">
                  {activeTab === "my" ? (
                    view === "grid" ? <GridCard course={course} /> : <ListCard course={course} />
                  ) : (
                    /* Discover Card */
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                       <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                          <div className={`w-12 h-12 ${course.style.iconBg} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                             {course.style.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                             <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-heading font-semibold text-foreground text-sm line-clamp-1">{course.title}</h3>
                                {(rawCourses ?? []).some(m => m.id === course.id) && (
                                   <span className="text-[10px] bg-primary/15 text-primary font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                      <CheckCircle size={8} /> ENROLLED
                                   </span>
                                )}
                             </div>
                             <p className="text-xs text-muted-foreground line-clamp-2 max-w-lg">{course.description || "Learn about this topic in detail with interactive lessons and quizzes."}</p>
                             <div className="flex items-center gap-3 mt-3 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                                <span className="flex items-center gap-1"><BookOpen size={10} /> {course.level_name}</span>
                                {(rawCourses ?? []).some(m => m.id === course.id) ? (
                                   <button 
                                      disabled={enrollMutation.isPending}
                                      onClick={() => enrollMutation.mutate({ id: course.id, selected: false })}
                                      className="flex items-center gap-1 text-destructive hover:underline disabled:opacity-50"
                                   >
                                      <MinusCircle size={10} /> Drop Subject
                                   </button>
                                ) : (
                                   <button 
                                      disabled={enrollMutation.isPending}
                                      onClick={() => enrollMutation.mutate({ id: course.id, selected: true })}
                                      className="flex items-center gap-1 text-primary hover:underline disabled:opacity-50"
                                   >
                                      <PlusCircle size={10} /> Enroll Now
                                   </button>
                                )}
                             </div>
                          </div>
                          <div className="shrink-0 w-full sm:w-auto">
                              {(rawCourses ?? []).some(m => m.id === course.id) ? (
                                 <button 
                                   onClick={() => setActiveTab("my")}
                                   className="w-full bg-primary text-white text-xs font-bold px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
                                 >
                                   Go to Subject <ChevronRight size={13} />
                                 </button>
                              ) : (
                                 <button 
                                   disabled={enrollMutation.isPending}
                                   onClick={() => enrollMutation.mutate({ id: course.id, selected: true })}
                                   className="w-full bg-primary text-white text-xs font-bold px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                 >
                                   {enrollMutation.isPending ? "Loading..." : "Join Category"} <PlusCircle size={13} />
                                 </button>
                              )}
                          </div>
                       </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && courses.length === 0 && (
            <div className="bg-card rounded-xl border border-border py-14 flex flex-col items-center text-center px-6">
            <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center mb-3">
              <BookOpen className="w-7 h-7 text-muted-foreground/40" />
            </div>
              <p className="font-heading font-bold text-foreground text-sm mb-1">No subjects enrolled yet</p>
              <p className="text-xs text-muted-foreground mb-5 max-w-xs">
                You haven't been enrolled in any subjects yet. Contact your administrator to get started.
              </p>
            </div>
          )}

          {/* Filtered empty state */}
          {!isLoading && courses.length > 0 && filtered.length === 0 && (
            <div className="bg-card rounded-xl border border-border py-14 flex flex-col items-center text-center px-6">
            <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center mb-3">
              <Search className="w-7 h-7 text-muted-foreground/40" />
            </div>
              <p className="font-heading font-bold text-foreground text-sm mb-1">No subjects found</p>
              <p className="text-xs text-muted-foreground mb-5 max-w-xs">
                {query ? `No results for "${query}". Try a different search.` : "No subjects match the current filters."}
              </p>
              <button onClick={clearAll}
                className="text-sm font-semibold text-primary border border-primary/30 px-4 py-2.5 rounded-lg hover:bg-primary/5 transition-colors">
                Clear Filters
              </button>
            </div>
          )}

          {/* Quick start banner */}
          {!isLoading && filtered.length > 0 && nextLesson && nextCourse && (
            <div className="bg-primary rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-white text-sm mb-0.5">Ready to continue?</p>
                <p className="text-xs text-white/80">
                  Next up in {nextCourse.title}:{" "}
                  <span className="text-white font-medium">{nextLesson.title}</span>
                </p>
              </div>
              <a
                href={`/lesson/${nextLesson.id}`}
                className="w-full sm:w-auto shrink-0 bg-white text-primary text-xs font-semibold px-4 py-2.5 rounded-lg hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
              >
                <Play size={13} className="fill-current" /> Resume Lesson
              </a>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
