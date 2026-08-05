import { useState, useMemo, useRef, useEffect, type ElementType, type ChangeEvent } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User, Mail, Globe, Edit2, CheckCircle, Camera, BookOpen, Book,
  FileQuestion, Trophy, Zap, Crown, Calendar, ChevronRight,
  Star, TrendingUp, Clock, AlertCircle, Save, X, Loader2, LogOut, KeyRound,
  Flame, Medal, GraduationCap as GradIcon, ChevronDown
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { getMe, getMyCourses, getMyProgress, getMyAttempts, updateMyProfile, uploadAvatar } from "@/lib/api";
import { getCourseStyle } from "@/lib/courseStyles";
import { useAuth } from "@/contexts/AuthContext";
import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import PaymentNavIcon from "@/assets/customIcons/dashboardicons/PaymentNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import SignOutIcon from "@/assets/customIcons/dashboardicons/SignOutIcon";

const LANGUAGES = ["English", "Chichewa", "English & Chichewa"];

/* ----------------------------------------------
   Helpers
---------------------------------------------- */
function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ");
  const ini = parts.length >= 2
    ? parts[0][0] + parts[parts.length - 1][0]
    : parts[0].slice(0, 2);
  return <>{ini.toUpperCase()}</>;
}

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 75
    ? "text-primary bg-primary/10"
    : score >= 50
      ? "text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400"
      : "text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-400";
  return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cls}`}>{score}%</span>;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function SkeletonBox({ className }: { className?: string }) {
  return <div className={`bg-muted rounded animate-pulse ${className ?? ""}`} />;
}

function EditableField({
  label, value, icon: Icon, editing, inputValue, onChange, type = "text", options, readOnly,
}: {
  label: string; value: string; icon: ElementType; editing: boolean;
  inputValue: string; onChange: (v: string) => void; type?: string;
  options?: string[]; readOnly?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={14} className="text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        {editing && !readOnly ? (
          options ? (
            <div className="relative">
              <select
                value={inputValue}
                onChange={(e) => onChange(e.target.value)}
                className="w-full text-sm text-foreground bg-muted rounded-lg pl-2.5 pr-8 py-1.5 border border-border outline-none focus:border-primary/40 transition-colors appearance-none cursor-pointer"
              >
                {options.map((o) => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>
          ) : (
            <input
              type={type}
              value={inputValue}
              onChange={(e) => onChange(e.target.value)}
              className="w-full text-sm text-foreground bg-muted rounded-lg px-2.5 py-1.5 border border-border outline-none focus:border-primary/40 transition-colors"
            />
          )
        ) : (
          <p className="text-sm font-medium text-foreground truncate">
            {value || <span className="text-muted-foreground italic">Not set</span>}
          </p>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------
   Main Component
---------------------------------------------- */
export default function Profile() {
  const navigate    = useNavigate();
  const queryClient = useQueryClient();
  const { logout }  = useAuth();
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("My Profile");
    setSubtitle("Manage your account and track your progress");
  }, [setTitle, setSubtitle]);

  /* -- Data -- */
  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });

  const { data: courses = [], isLoading: loadingCourses } = useQuery({
    queryKey: ["myCourses"],
    queryFn: getMyCourses,
  });

  const progressResults = useQueries({
    queries: courses.map(c => ({
      queryKey: ["myProgress", c.id],
      queryFn: () => getMyProgress(c.id),
      enabled: courses.length > 0,
    })),
  });

  const { data: attemptsData, isLoading: loadingAttempts } = useQuery({
    queryKey: ["myAttempts"],
    queryFn: getMyAttempts,
  });

  /* -- Avatar Upload -- */
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const avatarMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (updated) => {
      queryClient.setQueryData(["me"], updated);
      setUploadingAvatar(false);
    },
    onError: (err: any) => {
      setAvatarError(err.message || "Failed to upload image.");
      setUploadingAvatar(false);
    }
  });

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limit: 2MB
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Image size must be less than 2MB.");
      return;
    }

    setAvatarError(null);
    setUploadingAvatar(true);

    const reader = new FileReader();
    reader.onloadend = () => {
      avatarMutation.mutate(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  /* -- Edit / Save -- */
  const [editing,    setEditing]    = useState(false);
  const [draft,      setDraft]      = useState({ name: "", email: "", school: "", grade: "", language: "English" });
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(["me"], updated);
      setEditing(false);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2500);
    },
    onError: () => {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    },
  });

  function startEdit() {
    setDraft({
      name:     user?.name     ?? "",
      email:    user?.email    ?? "",
      school:   user?.school   ?? "",
      grade:    user?.grade    ?? "",
      language: user?.language || "English",
    });
    setEditing(true);
    setSaveStatus("idle");
  }
  function cancelEdit() { setEditing(false); setSaveStatus("idle"); }
  function saveEdit()   { setSaveStatus("saving"); mutation.mutate(draft); }

  /* -- Logout -- */
  function handleLogout() {
    logout();
    navigate("/");
  }

  /* -- Computed stats -- */
  const allProgress = progressResults.map(r => r.data).filter(Boolean);

  const totalCompletedLessons = useMemo(
    () => allProgress.reduce((sum, p) => sum + (p?.completedLessons.length ?? 0), 0),
    [allProgress]
  );

  const totalAttempts  = attemptsData?.totalAttempts  ?? 0;
  const passedAttempts = attemptsData?.passedAttempts ?? 0;
  const avgScore       = attemptsData?.avgScore       ?? 0;
  const recentAttempts = (attemptsData?.attempts ?? []).slice(0, 5);

  const subjectRows = useMemo(() => courses.map((c, i) => {
    const prog  = progressResults[i]?.data;
    const done  = prog?.completedLessons.length ?? 0;
    const total = prog?.totalLessons ?? 0;
    const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
    return { course: c, done, total, pct, style: getCourseStyle(c.title, i) };
  }), [courses, progressResults]);

  const hasPerfect = (attemptsData?.attempts ?? []).some(a => a.score === 100);
  const achievements = [
    { icon: Book,        label: "First Lesson",  earned: totalCompletedLessons >= 1,  hint: "Complete your first lesson" },
    { icon: Flame,       label: "10 Lessons",    earned: totalCompletedLessons >= 10, hint: "Complete 10 lessons" },
    { icon: Medal,       label: "Top Scorer",    earned: avgScore >= 80 && totalAttempts >= 3, hint: "Average 80%+ over 3+ quizzes" },
    { icon: Zap,         label: "Quiz Master",   earned: passedAttempts >= 5,         hint: "Pass 5 lesson quizzes" },
    { icon: Star,        label: "Perfect Score", earned: hasPerfect,                  hint: "Score 100% on any quiz" },
    { icon: GradIcon,    label: "All Subjects",  earned: courses.length >= 4,         hint: "Enrol in 4+ subjects" },
  ];

  const isIncomplete = user && (!user.school || !user.grade);

  /* ══════════════════════════════════════════ RENDER ══════════════════════════════════════════ */
  return (
    <div className="w-full min-w-0">
        <div className="p-3 sm:p-4 lg:p-6 space-y-4 max-w-5xl mx-auto">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
            <ChevronRight size={11} />
            <span className="text-foreground font-medium">Profile</span>
          </nav>

          {/* Incomplete banner */}
          {isIncomplete && !editing && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 rounded-xl p-3.5 flex items-start gap-3">
              <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Complete your profile</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                  Add your school and grade so we can give you better recommendations.
                </p>
              </div>
              <button
                onClick={startEdit}
                className="shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 px-2.5 py-1.5 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
              >
                Complete
              </button>
            </div>
          )}

          {/* -- Profile header card -- */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="h-20 sm:h-24 bg-gradient-to-r from-primary to-primary/70" />

            <div className="px-4 pb-4">
              <div className="flex items-end justify-between -mt-10 mb-3">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-card bg-muted flex items-center justify-center text-xl sm:text-2xl font-heading font-bold text-primary shadow-sm overflow-hidden group">
                    {uploadingAvatar ? (
                      <Loader2 size={22} className="animate-spin text-primary" />
                    ) : user?.avatar_url ? (
                      <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <Initials name={user?.name || "?"} />
                    )}
                    
                    {/* Overlay on hover */}
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Camera size={20} className="text-white" />
                    </div>
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload photo"
                    className="absolute bottom-0 right-0 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center shadow-sm hover:bg-muted transition-colors z-10"
                  >
                    <Camera size={11} className="text-muted-foreground" />
                  </button>
                </div>

                {/* Edit / Save controls */}
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {avatarError && (
                    <span className="text-xs text-destructive font-medium flex items-center gap-1">
                      <AlertCircle size={13} /> {avatarError}
                    </span>
                  )}
                  {saveStatus === "saved" && (
                    <span className="text-xs text-primary font-medium flex items-center gap-1">
                      <CheckCircle size={13} /> Saved
                    </span>
                  )}
                  {saveStatus === "error" && (
                    <span className="text-xs text-destructive font-medium flex items-center gap-1">
                      <AlertCircle size={13} /> Save failed
                    </span>
                  )}
                  {editing ? (
                    <>
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground border border-border px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <X size={13} /> Cancel
                      </button>
                      <button
                        onClick={saveEdit}
                        disabled={saveStatus === "saving"}
                        className="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60"
                      >
                        {saveStatus === "saving"
                          ? <><Loader2 size={13} className="animate-spin" /> Saving…</>
                          : <><Save size={13} /> Save Changes</>}
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={startEdit}
                      className="flex items-center gap-1.5 text-xs font-medium text-foreground border border-border px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Edit2 size={13} /> Edit Profile
                    </button>
                  )}
                </div>
              </div>

              {/* Name / email */}
              {loadingUser ? (
                <div className="space-y-2">
                  <SkeletonBox className="h-5 w-40" />
                  <SkeletonBox className="h-3 w-56" />
                  <SkeletonBox className="h-4 w-32 mt-1" />
                </div>
              ) : (
                <div>
                  <h2 className="font-heading font-bold text-foreground text-base sm:text-lg">{user?.name || "No name set"}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {user?.grade && (
                      <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">{user.grade}</span>
                    )}
                    {user?.school && (
                      <span className="text-xs text-muted-foreground">{user.school}</span>
                    )}
                    {user?.language && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Globe size={11} /> {user.language}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* -- 2-col layout -- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* ════ LEFT ════ */}
            <div className="space-y-6">

              {/* Personal Info Card */}
              <div className="bg-card rounded-xl border border-border p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ProfileNavIcon size={18} />
                    <h3 className="font-heading font-semibold text-foreground text-sm">Personal Information</h3>
                  </div>
                  {!editing && (
                    <button onClick={startEdit} className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5">
                      <Edit2 size={11} /> Edit
                    </button>
                  )}
                </div>

                {loadingUser ? (
                  <div className="space-y-4">
                    {[...Array(4)].map((_, i) => <SkeletonBox key={i} className="h-12 w-full" />)}
                  </div>
                ) : (
                  <>
                    <EditableField
                      label="Full Name" value={user?.name ?? ""} icon={User}
                      editing={editing} inputValue={draft.name}
                      onChange={(v) => setDraft({ ...draft, name: v })}
                    />
                     <EditableField
                      label="Email Address" value={user?.email ?? ""} icon={Mail}
                      editing={editing} inputValue={draft.email}
                      onChange={(v) => setDraft({ ...draft, email: v })}
                    />
                    <EditableField
                      label="School / Institution" value={user?.school ?? ""} icon={BookOpen}
                      editing={editing} inputValue={draft.school}
                      onChange={(v) => setDraft({ ...draft, school: v })}
                    />
                    <EditableField
                      label="Grade / Form" value={user?.grade ?? ""} icon={TrendingUp}
                      editing={editing} inputValue={draft.grade}
                      onChange={(v) => setDraft({ ...draft, grade: v })}
                    />
                    <EditableField
                      label="Preferred Language" value={user?.language || "English"} icon={Globe}
                      editing={editing} inputValue={draft.language}
                      onChange={(v) => setDraft({ ...draft, language: v })}
                      options={LANGUAGES}
                    />
                  </>
                )}
              </div>

              {/* Subscription Plan Card */}
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-heading font-semibold text-foreground text-sm mb-4 flex items-center gap-2">
                  <PaymentNavIcon size={18} /> Subscription Plan
                </h3>
                <div className="bg-muted/50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold bg-muted border border-border text-foreground px-2 py-0.5 rounded-full uppercase">Free Plan</span>
                    <span className="text-xs text-muted-foreground italic">Current</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Access to 2 subjects, limited AI sessions, and basic quizzes.
                  </p>
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Crown size={14} className="text-primary" />
                    <p className="text-xs font-semibold text-primary">Premium — MWK 4,500 / month</p>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {[
                      "All 8 MSCE subjects unlocked",
                      "Unlimited AI Tutor sessions",
                      "Full mock exam access",
                      "Downloadable notes (offline)",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-foreground">
                        <CheckCircle size={12} className="text-primary shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <a href="/payments" className="w-full bg-primary text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                    <Zap size={13} /> Upgrade to Premium
                  </a>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <Calendar size={12} />
                  <span>Member since {user ? new Date(user.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "—"}</span>
                </div>
              </div>

              {/* Account Actions */}
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-heading font-semibold text-foreground text-sm mb-4">Account Security</h3>
                <div className="space-y-3">
                  <button type="button" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border text-xs font-medium hover:bg-muted transition-colors">
                    <KeyRound size={14} className="text-muted-foreground" /> Change Password
                  </button>
                  <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-destructive/20 text-xs font-medium text-destructive hover:bg-destructive/5 transition-colors">
                    <SignOutIcon size={14} /> Sign Out
                  </button>
                </div>
              </div>
            </div>

            {/* ════ RIGHT ════ */}
            <div className="space-y-6">

              {/* Progress Overview Card */}
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-heading font-semibold text-foreground text-sm mb-4 flex items-center gap-2">
                  <ProgressNavIcon size={18} /> Progress Overview
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { label: "Enrolled",     value: courses.length,          icon: DashboardNavIcon, bgCls: "bg-primary/10"                       },
                    { label: "Lessons Done", value: totalCompletedLessons,   icon: AIAvatarNavIcon,  bgCls: "bg-green-50 dark:bg-green-950/40"    },
                    { label: "Quizzes",      value: totalAttempts,           icon: QuizNavIcon,      bgCls: "bg-blue-50 dark:bg-blue-950/40"      },
                    { label: "Avg Score",    value: totalAttempts > 0 ? `${avgScore}%` : "-", icon: ProfileNavIcon, bgCls: "bg-yellow-50 dark:bg-yellow-950/40" },
                  ].map((s) => (
                    <div key={s.label} className={`rounded-xl border border-border p-3.5 flex items-center gap-3 ${s.bgCls}`}>
                      <div className="w-10 h-10 bg-card rounded-lg flex items-center justify-center shrink-0 shadow-sm">
                        <s.icon size={22} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-foreground text-base leading-tight">{s.value}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight uppercase font-bold">{s.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Subject Progress</p>
                  {subjectRows.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic py-2">No subjects enrolled yet.</p>
                  ) : (
                    subjectRows.map(({ course, done, total, pct, style }) => (
                      <div key={course.id}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-foreground flex items-center gap-2">
                            <span>{style.icon}</span>
                            <span className="truncate max-w-[140px]">{course.title}</span>
                          </span>
                          <span className="text-xs font-bold text-foreground">{pct}%</span>
                        </div>
                        <div className="bg-muted rounded-full h-2">
                          <div className={`${style.barColor} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">{done} / {total || "?"} lessons completed</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Quiz Performance Card */}
              <div className="bg-card rounded-xl border border-border p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-2">
                    <QuizNavIcon size={18} /> Quiz Performance
                  </h3>
                  <button onClick={() => navigate("/quizzes")} className="text-xs text-primary font-medium hover:underline">View All</button>
                </div>

                {totalAttempts === 0 ? (
                  <div className="text-center py-8">
                    <FileQuestion className="w-10 h-10 text-muted-foreground/20 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No quiz data yet.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-4 mb-6 bg-muted/30 rounded-2xl p-4">
                      <div className="relative w-16 h-16 shrink-0">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="14" fill="none" strokeWidth="4" className="stroke-muted-foreground/20" />
                          <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(160,63%,32%)" strokeWidth="4" strokeDasharray={`${(avgScore / 100) * 87.9} 87.9`} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-heading font-bold text-foreground text-sm">{avgScore}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="font-heading font-bold text-foreground text-sm">Overall Average</p>
                        <p className="text-xs text-muted-foreground mt-1">{passedAttempts} of {totalAttempts} quizzes passed</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {recentAttempts.map((a, i) => (
                        <div key={a.id} className={`flex items-center justify-between py-2.5 ${i < recentAttempts.length - 1 ? "border-b border-border" : ""}`}>
                          <div className="min-w-0 flex-1 pr-4">
                            <p className="text-xs font-semibold text-foreground truncate">{a.lesson_title}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{a.course_title} • {formatDate(a.completed_at)}</p>
                          </div>
                          <ScoreBadge score={a.score} />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Achievements Card */}
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-heading font-semibold text-foreground text-sm mb-4 flex items-center gap-2">
                  <Star size={14} className="text-yellow-500" /> Achievements
                </h3>
                <div className="grid grid-cols-3 gap-2.5">
                  {achievements.map((a) => (
                    <div
                      key={a.label}
                      title={a.hint}
                      className={`flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                        a.earned ? "border-primary/20 bg-primary/5" : "border-border bg-muted/20 opacity-50"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${a.earned ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground/30"}`}>
                        <a.icon size={18} />
                      </div>
                      <p className="text-[10px] font-bold text-foreground leading-tight uppercase tracking-tight">{a.label}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

      </div>
    </div>
  );
}
