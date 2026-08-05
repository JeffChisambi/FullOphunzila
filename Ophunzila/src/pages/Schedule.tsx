import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  format, startOfWeek, endOfWeek, addWeeks, subWeeks,
  eachDayOfInterval, isToday, isBefore, parseISO,
  getHours, getMinutes,
} from "date-fns";
import {
  ChevronLeft, ChevronRight, Plus, Wand2, Flame, CheckCircle2,
  Clock, AlertCircle, X, Trash2, BookOpen,
  PlayCircle, Pencil, Bell, AlarmClock, CalendarDays, GraduationCap,
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import SessionModal from "@/components/schedule/SessionModal";
import SmartModal from "@/components/schedule/SmartModal";
import {
  getScheduleSessions, getScheduleStats, createScheduleSession,
  updateScheduleSession, deleteScheduleSession, markMissedSessions,
  smartGenerateSchedule, getMyCourses, getLessonsByCourse,
  clearSchedule,
  type ScheduleSession,
} from "@/lib/api";
import { toast } from "sonner";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";
import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";

/* -- Constants ----------------------------------- */
const HOUR_START = 6;
const HOUR_END   = 22;
const SLOT_H     = 60;          // px per hour
const TOTAL_H    = (HOUR_END - HOUR_START) * SLOT_H;
const HOURS      = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => i + HOUR_START);
const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* -- Subject colour palette ----------------------- */
const PALETTE = [
  { solid: "hsl(217,91%,50%)",   bg: "bg-blue-500/15",   border: "border-blue-400/40",   text: "text-blue-700",    dot: "bg-blue-500"   },
  { solid: "hsl(262,80%,55%)",   bg: "bg-purple-500/15", border: "border-purple-400/40", text: "text-purple-700",  dot: "bg-purple-500" },
  { solid: "hsl(160,63%,32%)",   bg: "bg-primary/10",    border: "border-primary/30",    text: "text-primary",     dot: "bg-primary"    },
  { solid: "hsl(36,95%,54%)",    bg: "bg-amber-400/15",  border: "border-amber-400/40",  text: "text-amber-700",   dot: "bg-amber-500"  },
  { solid: "hsl(330,86%,56%)",   bg: "bg-pink-500/15",    border: "border-pink-400/40",   text: "text-pink-700",    dot: "bg-pink-500"   },
  { solid: "hsl(174,72%,40%)",   bg: "bg-teal-500/15",   border: "border-teal-400/40",   text: "text-teal-700",    dot: "bg-teal-500"   },
  { solid: "hsl(0,84%,55%)",     bg: "bg-red-500/15",    border: "border-red-400/40",    text: "text-red-700",     dot: "bg-red-500"    },
  { solid: "hsl(240,62%,55%)",   bg: "bg-indigo-500/15", border: "border-indigo-400/40", text: "text-indigo-700",  dot: "bg-indigo-500" },
];

function courseColor(courseId?: string | null) {
  if (!courseId) return PALETTE[2];
  let h = 0;
  for (let i = 0; i < courseId.length; i++) h = (h * 31 + courseId.charCodeAt(i)) & 0x7fffffff;
  return PALETTE[h % PALETTE.length];
}

/* -- Helpers -------------------------------------- */
const toYMD    = (d: Date) => format(d, "yyyy-MM-dd");
const fmtHour  = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "am" : "pm"}`;
const fmtTime  = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

function sessionTop(time: string) {
  const [h, m] = time.slice(0, 5).split(":").map(Number);
  return ((h - HOUR_START) + m / 60) * SLOT_H;
}
function sessionHeight(duration = 60) {
  return Math.max(44, (duration / 60) * SLOT_H);
}

/* -- Reminder check ------------------------------- */
function getUpcomingReminder(sessions: ScheduleSession[]): ScheduleSession | null {
  const now       = new Date();
  const todayStr  = toYMD(now);
  const in10      = new Date(now.getTime() + 10 * 60_000);
  const minus5    = new Date(now.getTime() - 5  * 60_000);
  for (const s of sessions) {
    if (s.status !== "pending") continue;
    if (s.date    !== todayStr) continue;
    if (s.snoozed_until && new Date(s.snoozed_until) > now) continue;
    const [sh, sm] = s.time.slice(0, 5).split(":").map(Number);
    const st = new Date(); st.setHours(sh, sm, 0, 0);
    if (st <= in10 && st >= minus5) return s;
  }
  return null;
}

/* ══════════════════════════════════════════════════
   Main Component
══════════════════════════════════════════════════ */
export default function Schedule() {
  const qc       = useQueryClient();
  const navigate = useNavigate();
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("Study Timetable");
    setSubtitle("Build your weekly schedule and stay consistent");
  }, [setTitle, setSubtitle]);

  /* week anchor */
  const [anchor, setAnchor] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const weekDays = eachDayOfInterval({ start: anchor, end: endOfWeek(anchor, { weekStartsOn: 1 }) });

  /* modals */
  const [showAdd,     setShowAdd]     = useState(false);
  const [showSmart,   setShowSmart]   = useState(false);
  const [editTarget,  setEditTarget]  = useState<ScheduleSession | null>(null);
  const [smartResult, setSmartResult] = useState<{ created: number } | null>(null);

  /* add-via-cell prefill */
  const [addDate, setAddDate] = useState("");
  const [addTime, setAddTime] = useState("");

  /* mobile day tab */
  const [mobileDay, setMobileDay] = useState(0); // index 0-6

  /* reminders */
  const [reminder,   setReminder]   = useState<ScheduleSession | null>(null);
  const [dismissed,  setDismissed]  = useState<Set<string>>(new Set());

  /* lessons cache */
  const [courseLessons, setCourseLessons] = useState<Record<string, { id: string; title: string; lesson_order: number }[]>>({});

  /* -- queries -- */
  const monthStr  = format(anchor, "yyyy-MM");
  const monthStr2 = format(endOfWeek(anchor, { weekStartsOn: 1 }), "yyyy-MM");

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["schedule", monthStr],
    queryFn:  () => getScheduleSessions({ month: monthStr }),
  });
  const { data: sessions2 = [] } = useQuery({
    queryKey:  ["schedule", monthStr2],
    queryFn:   () => getScheduleSessions({ month: monthStr2 }),
    enabled:   monthStr !== monthStr2,
  });
  const allSessions = monthStr === monthStr2 ? sessions : [...sessions, ...sessions2];

  const { data: stats } = useQuery({
    queryKey: ["schedule-stats"],
    queryFn:  getScheduleStats,
    refetchInterval: 60_000,
  });

  const { data: coursesData } = useQuery({
    queryKey: ["my-courses"],
    queryFn:  getMyCourses,
  });
  const courses = (coursesData ?? []).map(c => ({ id: c.id, title: c.title }));

  /* -- mark missed -- */
  useEffect(() => { markMissedSessions().catch(() => {}); }, []);

  /* -- reminder polling -- */
  useEffect(() => {
    const check = () => {
      const r = getUpcomingReminder(allSessions);
      if (r && !dismissed.has(r.id)) setReminder(r);
      else setReminder(null);
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, [allSessions, dismissed]);

  /* -- load lessons -- */
  const loadLessons = useCallback(async (cid: string) => {
    if (courseLessons[cid]) return;
    try {
      const data = await getLessonsByCourse(cid);
      setCourseLessons(prev => ({ ...prev, [cid]: data }));
    } catch { /* silent */ }
  }, [courseLessons]);

  /* -- mutations -- */
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["schedule"] });
    qc.invalidateQueries({ queryKey: ["schedule-stats"] });
  };
  const createMut = useMutation({
    mutationFn: createScheduleSession,
    onSuccess:  () => { invalidate(); setShowAdd(false); toast.success("Session added to timetable!"); },
    onError:    (e: Error) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateScheduleSession>[1] }) =>
      updateScheduleSession(id, payload),
    onSuccess:  () => { invalidate(); setEditTarget(null); setShowAdd(false); toast.success("Session updated."); },
    onError:    (e: Error) => toast.error(e.message),
  });
  const deleteMut = useMutation({
    mutationFn: deleteScheduleSession,
    onSuccess:  () => { invalidate(); toast.success("Session removed."); },
    onError:    () => toast.error("Could not delete session."),
  });
  const smartMut = useMutation({
    mutationFn: smartGenerateSchedule,
    onSuccess:  (data) => { invalidate(); setSmartResult(data); },
    onError:    (e: Error) => toast.error(e.message),
  });
  const clearMut = useMutation({
    mutationFn: clearSchedule,
    onSuccess:  () => { invalidate(); toast.success("Schedule cleared."); },
    onError:    () => toast.error("Could not clear schedule."),
  });

  /* -- snooze / dismiss reminder -- */
  function snooze(mins: number) {
    if (!reminder) return;
    const until = new Date(Date.now() + mins * 60_000).toISOString();
    updateScheduleSession(reminder.id, { snoozedUntil: until }).catch(() => {});
    setDismissed(prev => new Set([...prev, reminder.id]));
    setReminder(null);
  }

  /* -- sessions by date -- */
  const byDate = allSessions.reduce<Record<string, ScheduleSession[]>>((acc, s) => {
    const d = typeof s.date === "string" ? s.date.slice(0, 10) : toYMD(new Date(s.date as unknown as string));
    if (!acc[d]) acc[d] = [];
    acc[d].push(s);
    return acc;
  }, {});

  /* -- today sessions + upcoming this week -- */
  const todayStr   = toYMD(new Date());
  const todaySess  = (byDate[todayStr] ?? []).slice().sort((a, b) => a.time.localeCompare(b.time));
  const upcomingWk = weekDays.flatMap(d => (byDate[toYMD(d)] ?? []).filter(s => s.status === "pending"))
                             .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
                             .slice(0, 5);

  /* -- open add modal from grid cell -- */
  function openAddFromCell(day: Date, hour: number) {
    const h = String(hour).padStart(2, "0");
    setAddDate(toYMD(day));
    setAddTime(`${h}:00`);
    setEditTarget(null);
    setShowAdd(true);
  }

  /* ══════════════════════════════════════════
     Render
  ══════════════════════════════════════════ */
  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 min-w-0">

        {/* -- Reminder Banner -- */}
        {reminder && (
          <div className="rounded-2xl overflow-hidden shadow-lg"
            style={{ background: "linear-gradient(135deg, #0d7f73 0%, #1dbb8d 100%)" }}>
            <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <CalendarNavIcon size={24} active />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-white truncate flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Upcoming session — {reminder.title}
                  </p>
                  <p className="text-xs text-white/75 mt-0.5">Scheduled at {fmtTime(reminder.time)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => reminder.lesson_id ? navigate(`/lesson/${reminder.lesson_id}`) : navigate("/courses")}
                  className="px-3 py-1.5 bg-white text-primary text-xs font-bold rounded-xl hover:bg-white/90">
                  Start Now
                </button>
                {[10, 30, 60].map(m => (
                  <button key={m} onClick={() => snooze(m)}
                    className="px-3 py-1.5 bg-white/20 text-white text-xs font-medium rounded-xl hover:bg-white/30 flex items-center gap-1">
                    <AlarmClock className="w-3.5 h-3.5" />{m < 60 ? `${m}m` : "1hr"}
                  </button>
                ))}
                <button onClick={() => { setDismissed(prev => new Set([...prev, reminder.id])); setReminder(null); }}
                  className="p-1.5 hover:bg-white/20 rounded-xl">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* -- Header -- */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="font-heading font-bold text-foreground text-lg sm:text-xl">Study Timetable</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(anchor, "d MMM")} – {format(endOfWeek(anchor, { weekStartsOn: 1 }), "d MMM yyyy")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Week nav */}
            <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
              <button type="button" onClick={() => setAnchor(a => subWeeks(a, 1))}
                className="p-1.5 rounded-lg hover:bg-background transition-colors text-muted-foreground hover:text-foreground">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setAnchor(startOfWeek(new Date(), { weekStartsOn: 1 }))}
                className="px-2.5 py-1 text-xs font-semibold text-primary hover:bg-background rounded-lg transition-colors">
                Today
              </button>
              <button type="button" onClick={() => setAnchor(a => addWeeks(a, 1))}
                className="p-1.5 rounded-lg hover:bg-background transition-colors text-muted-foreground hover:text-foreground">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button onClick={() => { if(confirm("Are you sure you want to clear your entire schedule?")) clearMut.mutate(); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-destructive/30 text-destructive text-xs font-semibold hover:bg-destructive/5 transition-colors">
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>

            <button onClick={() => { setShowSmart(true); setSmartResult(null); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/5 transition-colors">
              <Wand2 className="w-3.5 h-3.5" /> Smart Plan
            </button>

            <button onClick={() => { setEditTarget(null); setAddDate(todayStr); setAddTime("08:00"); setShowAdd(true); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {/* -- Stats Strip -- */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { icon: <Flame className="w-5 h-5 text-amber-600" />,        value: stats.streak,    label: "Day Streak",  bg: "bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-amber-900/40"  },
              { icon: <CheckCircle2 className="w-5 h-5 text-green-600" />,  value: stats.completed,  label: "Completed",   bg: "bg-green-50 border-green-100 dark:bg-green-950/30 dark:border-green-900/40"  },
              { icon: <Clock className="w-5 h-5 text-blue-600" />,         value: stats.pending,    label: "Upcoming",    bg: "bg-blue-50 border-blue-100 dark:bg-blue-950/30 dark:border-blue-900/40"    },
              { icon: <AlertCircle className="w-5 h-5 text-red-600" />,    value: stats.missed,     label: "Missed",      bg: "bg-red-50 border-red-100 dark:bg-red-950/30 dark:border-red-900/40"      },
            ].map(s => (
              <div key={s.label} className={`${s.bg} border rounded-xl px-3.5 py-3 flex items-center gap-2.5`}>
                <div className="shrink-0">{s.icon}</div>
                <div>
                  <p className="font-heading font-bold text-foreground text-lg leading-none">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              </div>
            ))}

            {stats.total > 0 && (
              <div className="col-span-2 sm:col-span-4 bg-card border border-border rounded-xl px-4 py-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    {Math.round((stats.completed / stats.total) * 100)}% sessions completed this month
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    stats.completed >= stats.total * 0.7
                      ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                      : stats.missed > stats.completed
                      ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                  }`}>
                    {stats.completed >= stats.total * 0.7 ? "On Track" : stats.missed > stats.completed ? "Falling behind" : "Keep going!"}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-700"
                    style={{ width: `${Math.round((stats.completed / stats.total) * 100)}%` }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* -- Main layout: timetable + sidebar -- */}
        <div className="flex flex-col lg:flex-row gap-4">

          {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              TIMETABLE GRID
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
          <div className="flex-1 min-w-0 bg-card border border-border rounded-2xl overflow-hidden">

            {/* Mobile day tabs */}
            <div className="flex border-b border-border lg:hidden overflow-x-auto no-scrollbar">
              {weekDays.map((day, i) => (
                <button key={i} onClick={() => setMobileDay(i)}
                  className={`flex-1 min-w-[44px] flex flex-col items-center py-2.5 px-1 text-center transition-colors border-b-2 ${
                    mobileDay === i
                      ? "border-primary text-primary bg-primary/5"
                      : "border-transparent text-muted-foreground hover:bg-muted/40"
                  }`}>
                  <span className="text-[10px] font-semibold uppercase tracking-wide">{DAYS_SHORT[i]}</span>
                  <span className={`text-sm font-bold mt-0.5 w-6 h-6 rounded-full flex items-center justify-center ${
                    isToday(day) ? "bg-primary text-white" : ""
                  }`}>
                    {format(day, "d")}
                  </span>
                </button>
              ))}
            </div>

            {/* Desktop day headers */}
            <div className="hidden lg:grid border-b border-border"
              style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}>
              <div className="p-2 text-center text-xs text-muted-foreground border-r border-border">
                <Clock className="w-3 h-3 mx-auto" />
              </div>
              {weekDays.map((day, i) => (
                <div key={i} className={`p-3 text-center border-r border-border last:border-0 ${
                  isToday(day) ? "bg-primary/5" : ""
                }`}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{DAYS_SHORT[i]}</p>
                  <div className={`text-base font-bold mt-0.5 w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                    isToday(day) ? "bg-primary text-white" : "text-foreground"
                  }`}>
                    {format(day, "d")}
                  </div>
                </div>
              ))}
            </div>

            {/* -- Scrollable time grid -- */}
            <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 380px)", minHeight: 320 }}>

              {/* DESKTOP: 7-column time grid */}
              <div className="hidden lg:block relative">
                <div className="grid" style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}>

                  {/* Left: hour labels */}
                  <div className="border-r border-border">
                    {HOURS.map(h => (
                      <div key={h}
                        style={{ height: SLOT_H }}
                        className="flex items-start justify-end pr-2 pt-1.5 border-b border-border/50 last:border-0">
                        <span className="text-[10px] text-muted-foreground font-medium">{fmtHour(h)}</span>
                      </div>
                    ))}
                  </div>

                  {/* 7 day columns */}
                  {weekDays.map((day, di) => {
                    const dStr = toYMD(day);
                    const daySess = (byDate[dStr] ?? []).sort((a, b) => a.time.localeCompare(b.time));
                    const col = courseColor;

                    return (
                      <div key={di} className={`relative border-r border-border last:border-0 ${isToday(day) ? "bg-primary/[0.02]" : ""}`}
                        style={{ height: TOTAL_H }}>

                        {/* Hour grid lines */}
                        {HOURS.map(h => (
                          <div key={h}
                            className="absolute left-0 right-0 border-b border-border/40 cursor-pointer hover:bg-primary/5 transition-colors group"
                            style={{ top: (h - HOUR_START) * SLOT_H, height: SLOT_H }}
                            onClick={() => openAddFromCell(day, h)}>
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                                <Plus className="w-3 h-3 text-primary" />
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Session blocks */}
                        {daySess.map(s => {
                          const c = col(s.course_id);
                          const top = sessionTop(s.time);
                          const ht  = sessionHeight(60);
                          const isCompleted = s.status === "completed";
                          const isMissed    = s.status === "missed";

                          return (
                            <div key={s.id}
                              className={`absolute left-1 right-1 rounded-lg border px-1.5 py-1 cursor-pointer
                                         hover:shadow-md transition-all z-10 overflow-hidden
                                         ${isCompleted ? "opacity-60" : ""}
                                         ${c.bg} ${c.border}`}
                              style={{ top: top + 2, height: ht - 4 }}
                              onClick={(e) => { e.stopPropagation(); setEditTarget(s); setShowAdd(true); }}>

                              {/* Coloured left accent */}
                              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                                style={{ background: c.solid }} />

                              <div className="pl-1.5 min-w-0">
                                <p className={`text-[11px] font-bold leading-tight truncate flex items-center gap-1 ${c.text}`}>
                                  {isCompleted && <CheckCircle2 className="w-2.5 h-2.5" />}
                                  {isMissed && <AlertCircle className="w-2.5 h-2.5" />}
                                  {s.title}
                                </p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">
                                  {fmtTime(s.time)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE: single day column */}
              <div className="lg:hidden">
                {(() => {
                  const day      = weekDays[mobileDay];
                  const dStr     = toYMD(day);
                  const daySess  = (byDate[dStr] ?? []).sort((a, b) => a.time.localeCompare(b.time));

                  return (
                    <div className="relative" style={{ height: TOTAL_H }}>
                      {/* Hour lines + click zones */}
                      {HOURS.map(h => (
                        <div key={h}
                          className="absolute left-0 right-0 flex border-b border-border/40 cursor-pointer hover:bg-primary/5 transition-colors group"
                          style={{ top: (h - HOUR_START) * SLOT_H, height: SLOT_H }}
                          onClick={() => openAddFromCell(day, h)}>
                          <div className="w-14 shrink-0 flex items-start justify-end pr-2 pt-1.5">
                            <span className="text-[10px] text-muted-foreground font-medium">{fmtHour(h)}</span>
                          </div>
                          <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                              <Plus className="w-3 h-3 text-primary" />
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Session blocks */}
                      {daySess.map(s => {
                        const c   = courseColor(s.course_id);
                        const top = sessionTop(s.time);
                        const ht  = sessionHeight(60);
                        const isCompleted = s.status === "completed";

                        return (
                          <div key={s.id}
                            className={`absolute left-16 right-2 rounded-xl border px-2.5 py-2 cursor-pointer
                                       hover:shadow-md transition-all z-10
                                       ${isCompleted ? "opacity-60" : ""}
                                       ${c.bg} ${c.border}`}
                            style={{ top: top + 2, height: ht - 4 }}
                            onClick={() => { setEditTarget(s); setShowAdd(true); }}>

                            <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
                              style={{ background: c.solid }} />

                            <div className="pl-1 min-w-0">
                              <p className={`text-xs font-bold truncate flex items-center gap-1 ${c.text}`}>
                                {isCompleted && <CheckCircle2 className="w-3 h-3" />}
                                {s.title}
                              </p>
                              {s.course_title && (
                                <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                                  <BookOpen className="w-2.5 h-2.5 inline mr-0.5" />{s.course_title}
                                </p>
                              )}
                              <p className="text-[10px] text-muted-foreground mt-0.5">{fmtTime(s.time)}</p>
                            </div>
                          </div>
                        );
                      })}

                      {daySess.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <CalendarNavIcon size={32} active />
                          <p className="text-xs text-muted-foreground/50">No sessions — tap a time slot</p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Colour legend */}
            <div className="hidden lg:flex items-center gap-4 px-4 py-2.5 border-t border-border flex-wrap">
              {[
                { dot: "bg-primary",    label: "Pending" },
                { dot: "bg-green-500",  label: "Completed" },
                { dot: "bg-red-500",    label: "Missed" },
              ].map(({ dot, label }) => (
                <span key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={`w-2 h-2 rounded-full ${dot}`} />
                  {label}
                </span>
              ))}
              <span className="ml-auto text-xs text-muted-foreground">
                Click any empty slot to add a session
              </span>
            </div>
          </div>

          {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              SIDEBAR: Today's plan + upcoming
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
          <div className="w-full lg:w-72 xl:w-80 shrink-0 space-y-3">

            {/* Today's Plan */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border"
                style={{ background: "linear-gradient(135deg, #0d7f73 0%, #1dbb8d 100%)" }}>
                <div className="flex items-center gap-2">
                  <CalendarNavIcon size={20} active />
                  <p className="text-sm font-bold text-white">Today's Plan</p>
                </div>
                <p className="text-xs text-white/75">{format(new Date(), "EEE, d MMM")}</p>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-border">
                {todaySess.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                    <CalendarNavIcon size={28} active />
                    <p className="text-xs font-medium text-muted-foreground">Nothing scheduled today</p>
                    <button onClick={() => { setAddDate(todayStr); setAddTime("08:00"); setEditTarget(null); setShowAdd(true); }}
                      className="mt-2 text-xs text-primary font-semibold hover:underline">
                      + Add a session
                    </button>
                  </div>
                ) : todaySess.map(s => {
                  const c = courseColor(s.course_id);
                  return (
                    <div key={s.id} className="px-4 py-3 flex items-start gap-3 hover:bg-muted/30 transition-colors">
                      <div className={`w-1 self-stretch rounded-full shrink-0`} style={{ background: c.solid }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{s.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" /> {fmtTime(s.time)}
                          {s.course_title && <> · {s.course_title}</>}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {s.status !== "completed" && (
                          <button title="Mark done"
                            onClick={() => updateMut.mutate({ id: s.id, payload: { status: "completed" } })}
                            className="p-1 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button title="Edit"
                          onClick={() => { setEditTarget(s); setShowAdd(true); }}
                          className="p-1 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" title="Delete"
                          onClick={() => deleteMut.mutate(s.id)}
                          className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming this week */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-primary" /> Upcoming
                </p>
                <span className="text-xs text-muted-foreground">This week</span>
              </div>

              <div className="divide-y divide-border max-h-64 overflow-y-auto">
                {upcomingWk.length === 0 ? (
                  <div className="py-6 text-center">
                    <p className="text-xs text-muted-foreground">No upcoming sessions this week</p>
                  </div>
                ) : upcomingWk.map(s => {
                  const c        = courseColor(s.course_id);
                  const sDate    = parseISO(s.date.slice(0, 10));
                  const isToday_ = s.date.slice(0, 10) === todayStr;

                  return (
                    <div key={s.id} className="px-4 py-2.5 flex items-center gap-2.5 hover:bg-muted/30 transition-colors">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{s.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {isToday_ ? "Today" : format(sDate, "EEE d MMM")} · {fmtTime(s.time)}
                        </p>
                      </div>
                      <button onClick={() => { setEditTarget(s); setShowAdd(true); }}
                        className="p-1 rounded-lg hover:bg-muted text-muted-foreground transition-colors shrink-0">
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Smart Plan CTA (mobile) */}
            <button onClick={() => { setShowSmart(true); setSmartResult(null); }}
              className="sm:hidden w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/30 text-primary text-sm font-semibold hover:bg-primary/5 transition-colors bg-card">
              <Wand2 className="w-4 h-4" /> Generate Smart Study Plan
            </button>
        </div>
      </div>

      {/* -- Modals -- */}
      {showAdd && (
        <SessionModal
          mode={editTarget ? "edit" : "add"}
          initialDate={addDate || todayStr}
          initialTime={addTime || "08:00"}
          session={editTarget}
          courses={courses}
          lessons={courseLessons}
          onLoadLessons={loadLessons}
          saving={createMut.isPending || updateMut.isPending}
          onSave={(data) => {
            if (editTarget) {
              updateMut.mutate({
                id:      editTarget.id,
                payload: { title: data.title, courseId: data.courseId || null, lessonId: data.lessonId || null, date: data.date, time: data.time },
              });
            } else {
              createMut.mutate({
                title:    data.title,
                courseId: data.courseId  || undefined,
                lessonId: data.lessonId  || undefined,
                date:     data.date,
                time:     data.time,
              });
            }
          }}
          onClose={() => { setShowAdd(false); setEditTarget(null); }}
        />
      )}

      {showSmart && (
        <SmartModal
          loading={smartMut.isPending}
          result={smartResult}
          onGenerate={(opts) => smartMut.mutate(opts)}
          onClose={() => { setShowSmart(false); setSmartResult(null); }}
        />
      )}
    </div>
  );
}
