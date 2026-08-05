import { useState, useEffect, type ElementType, type ReactNode } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  updateMyProfile, updateNotificationPrefs, updateAppPrefs, 
  changePassword, getSessions, revokeSession, UserSession 
} from "@/lib/api";

import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import SettingsNavIcon from "@/assets/customIcons/dashboardicons/SettingsNavIcon";
import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";
import PreferencesIcon from "@/assets/customIcons/dashboardicons/PreferencesIcon";
import SecurityIcon from "@/assets/customIcons/dashboardicons/SecurityIcon";
import SignOutIcon from "@/assets/customIcons/dashboardicons/SignOutIcon";

import {
  Lock, Mail, Globe, Bell, Sun, Type, LogOut,
  Monitor, ChevronRight, Check, Eye, EyeOff, Save,
  X, Shield, Smartphone, Laptop, AlertTriangle,
  BellOff, BellRing, BookOpen, Bot, FileQuestion,
  ChevronDown
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

/* --- Types --- */
type SectionId = "account" | "notifications" | "preferences" | "security";

/* --- Section nav config --- */
const SECTIONS: { id: SectionId; icon: ElementType; label: string; description: string }[] = [
  { id: "account",       icon: ProfileNavIcon,   label: "Account Settings",     description: "Email, password & language" },
  { id: "notifications", icon: SettingsNavIcon,  label: "Notification Settings", description: "Manage your alerts"         },
  { id: "preferences",   icon: PreferencesIcon,  label: "App Preferences",       description: "Appearance & accessibility" },
  { id: "security",      icon: SecurityIcon,     label: "Security & Logout",     description: "Sessions & sign out"        },
];

/* --- Toggle --- */
function Toggle({
  enabled, onChange, label, description, icon: Icon,
}: {
  enabled: boolean; onChange: (v: boolean) => void;
  label: string; description?: string; icon?: ElementType;
}) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-border last:border-0">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {Icon && (
            <div className={cn(
              "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
              enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            )}>
              <Icon size={16} />
            </div>
          )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground leading-tight">{label}</p>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative shrink-0 ml-4 w-10 h-6 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
          enabled ? "bg-primary" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white dark:bg-foreground rounded-full shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* --- Card wrapper --- */
function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-card rounded-xl border border-border p-4 ${className}`}>
      {children}
    </div>
  );
}

/* --- Card title --- */
function CardTitle({ icon: Icon, label }: { icon: ElementType; label: string }) {
  return (
    <h3 className="font-heading font-semibold text-foreground text-sm mb-4 flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Icon size={14} className="text-primary" />
      </div>
      {label}
    </h3>
  );
}

/* --- Password field --- */
function PasswordField({
  label, value, onChange, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label className="block text-xs text-muted-foreground mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "••••••••"}
          className="w-full text-sm text-foreground bg-muted rounded-lg pl-3 pr-10 py-2.5 border border-border outline-none focus:border-primary/40 transition-colors placeholder:text-muted-foreground/60"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    </div>
  );
}

/* --- Account section --- */
function AccountSection() {
  const { user, setUser } = useAuth();
  const queryClient = useQueryClient();
  const LANGS = ["English", "Chichewa", "English & Chichewa"];

  const [emailDraft, setEmailDraft]     = useState(user?.email || "");
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailSaved, setEmailSaved]     = useState(false);

  const [langDraft, setLangDraft]   = useState(user?.language || "English & Chichewa");
  const [langSaved, setLangSaved]   = useState(false);

  const [pwdCurrent, setPwdCurrent] = useState("");
  const [pwdNew, setPwdNew]         = useState("");
  const [pwdConfirm, setPwdConfirm] = useState("");
  const [pwdError, setPwdError]     = useState("");
  const [pwdSaved, setPwdSaved]     = useState(false);

  const profileMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setEditingEmail(false);
      setEmailSaved(true);
      setLangSaved(true);
      setTimeout(() => { setEmailSaved(false); setLangSaved(false); }, 2500);
    }
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setPwdCurrent(""); setPwdNew(""); setPwdConfirm("");
      setPwdSaved(true); setTimeout(() => setPwdSaved(false), 2500);
    },
    onError: (err: any) => {
      setPwdError(err.message || "Failed to update password.");
    }
  });

  function saveEmail() {
    profileMutation.mutate({ name: user?.name || "", email: emailDraft });
  }

  function saveLang() {
    profileMutation.mutate({ name: user?.name || "", email: user?.email || "", language: langDraft });
  }

  function savePassword() {
    setPwdError("");
    if (!pwdCurrent) { setPwdError("Enter your current password."); return; }
    if (pwdNew.length < 8) { setPwdError("New password must be at least 8 characters."); return; }
    if (pwdNew !== pwdConfirm) { setPwdError("Passwords do not match."); return; }
    passwordMutation.mutate({ currentPassword: pwdCurrent, newPassword: pwdNew });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Email */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <CardTitle icon={Mail} label="Email Address" />
            {emailSaved && (
              <span className="text-xs text-primary font-medium flex items-center gap-1 ml-2 shrink-0">
                <Check size={12} /> Saved
              </span>
            )}
          </div>
          {editingEmail ? (
            <>
              <label className="block text-xs text-muted-foreground mb-1.5">New email address</label>
              <input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="w-full text-sm text-foreground bg-muted rounded-lg px-3 py-2.5 border border-border outline-none focus:border-primary/40 transition-colors mb-3"
              />
              <div className="flex items-center gap-2">
                <button
                  disabled={profileMutation.isPending}
                  onClick={() => { setEmailDraft(user?.email || ""); setEditingEmail(false); }}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground border border-border px-3 py-2 rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <X size={12} /> Cancel
                </button>
                <button
                  disabled={profileMutation.isPending}
                  onClick={saveEmail}
                  className="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Save size={12} /> {profileMutation.isPending ? "Updating..." : "Update Email"}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-foreground break-all">{user?.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Your account email address</p>
              </div>
              <button
                onClick={() => setEditingEmail(true)}
                className="shrink-0 text-xs font-medium text-primary border border-primary/20 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-colors"
              >
                Change
              </button>
            </div>
          )}
        </Card>

        {/* Language */}
        <Card>
          <div className="flex items-center justify-between mb-1">
            <CardTitle icon={Globe} label="Language Preference" />
            {langSaved && (
              <span className="text-xs text-primary font-medium flex items-center gap-1 ml-2 shrink-0">
                <Check size={12} /> Saved
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-3">Language for course content and interface.</p>
          <div className="flex flex-col gap-2 mb-3">
            {LANGS.map((l) => (
              <button
                key={l}
                onClick={() => setLangDraft(l)}
                className={`flex items-center gap-2 text-sm px-3 py-2.5 rounded-xl border transition-all text-left ${
                  langDraft === l
                    ? "border-primary bg-primary/5 text-primary font-semibold"
                    : "border-border text-foreground hover:bg-muted"
                }`}
              >
                <Globe size={13} className="shrink-0" />
                {l}
                {langDraft === l && <Check size={12} className="ml-auto shrink-0" />}
              </button>
            ))}
          </div>
          {langDraft !== user?.language && (
            <button
              disabled={profileMutation.isPending}
              onClick={saveLang}
              className="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Save size={12} /> {profileMutation.isPending ? "Saving..." : "Save Language"}
            </button>
          )}
        </Card>
      </div>

      {/* Password */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <CardTitle icon={Lock} label="Change Password" />
          {pwdSaved && (
            <span className="text-xs text-primary font-medium flex items-center gap-1">
              <Check size={12} /> Updated
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6">
          <PasswordField label="Current password"     value={pwdCurrent} onChange={setPwdCurrent} />
          <PasswordField label="New password"         value={pwdNew}     onChange={setPwdNew}     placeholder="At least 8 characters" />
          <PasswordField label="Confirm new password" value={pwdConfirm} onChange={setPwdConfirm} />
        </div>
        {pwdError && (
          <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 border border-destructive/20 rounded-lg px-3 py-2 mb-3">
            <AlertTriangle size={12} className="shrink-0" /> {pwdError}
          </div>
        )}
        <button
          disabled={passwordMutation.isPending}
          onClick={savePassword}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Lock size={12} /> {passwordMutation.isPending ? "Updating..." : "Update Password"}
        </button>
      </Card>
    </div>
  );
}

/* --- Notifications section --- */
function NotificationsSection() {
  const { user, setUser } = useAuth();
  const [notifs, setNotifs] = useState(user?.notification_prefs || {
    newLessons:    true,
    quizReminders: true,
    aiUpdates:     false,
    weeklyReport:  true,
    announcements: false,
  });

  const mutation = useMutation({
    mutationFn: updateNotificationPrefs,
    onSuccess: (updatedPrefs) => {
      if (user) {
        setUser({ ...user, notification_prefs: updatedPrefs });
      }
    }
  });

  function toggle(key: string) {
    const next = { ...notifs, [key]: !notifs[key] };
    setNotifs(next);
    mutation.mutate(next);
  }

  const allOff = Object.values(notifs).every((v) => !v);

  return (
    <div className="space-y-4">
      {allOff && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 rounded-xl px-4 py-3">
          <BellOff size={15} className="text-amber-500 shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">All notifications are off. You may miss important updates.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardTitle icon={ProgressNavIcon} label="Learning" />
          <p className="text-xs text-muted-foreground -mt-2 mb-1">Course and lesson alerts.</p>
          <Toggle enabled={notifs.newLessons}    onChange={() => toggle("newLessons")}    icon={ProgressNavIcon}  label="New Lessons Available"  description="When new lesson content is published"     />
          <Toggle enabled={notifs.quizReminders} onChange={() => toggle("quizReminders")} icon={QuizNavIcon}      label="Quiz Reminders"          description="Reminders to complete pending quizzes"    />
          <Toggle enabled={notifs.weeklyReport}  onChange={() => toggle("weeklyReport")}  icon={CalendarNavIcon}  label="Weekly Progress Report"  description="A summary of your learning each week"     />
        </Card>

        <Card>
          <CardTitle icon={AIAvatarNavIcon} label="AI & Platform" />
          <p className="text-xs text-muted-foreground -mt-2 mb-1">Updates from AI Tutor and the platform.</p>
          <Toggle enabled={notifs.aiUpdates}     onChange={() => toggle("aiUpdates")}     icon={AIAvatarNavIcon}  label="AI Chat Updates"          description="Updates from your AI Tutor sessions"     />
          <Toggle enabled={notifs.announcements} onChange={() => toggle("announcements")} icon={SettingsNavIcon}  label="Platform Announcements"    description="Feature releases and important news"      />

          <div className="pt-4 mt-2 border-t border-border flex items-center gap-2">
            <button
              onClick={() => {
                const next = { newLessons: true, quizReminders: true, aiUpdates: true, weeklyReport: true, announcements: true };
                setNotifs(next);
                mutation.mutate(next);
              }}
              className="text-xs font-medium text-primary border border-primary/20 px-3 py-2 rounded-lg hover:bg-primary/5 transition-colors"
            >
              Enable All
            </button>
            <button
              onClick={() => {
                const next = { newLessons: false, quizReminders: false, aiUpdates: false, weeklyReport: false, announcements: false };
                setNotifs(next);
                mutation.mutate(next);
              }}
              className="text-xs font-medium text-muted-foreground border border-border px-3 py-2 rounded-lg hover:bg-muted transition-colors"
            >
              Disable All
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* --- Preferences section --- */
function PreferencesSection() {
  const { user, setUser } = useAuth();
  const { isDark, setTheme } = useTheme();
  
  const [fontSize, setFontSize]         = useState<"small" | "medium" | "large">(user?.app_prefs?.fontSize || "medium");
  const [reduceMotion, setReduceMotion] = useState(user?.app_prefs?.reduceMotion || false);
  const [highContrast, setHighContrast] = useState(user?.app_prefs?.highContrast || false);

  const mutation = useMutation({
    mutationFn: updateAppPrefs,
    onSuccess: (updatedPrefs) => {
      if (user) {
        setUser({ ...user, app_prefs: updatedPrefs });
      }
    }
  });

  const updatePref = (key: string, val: any) => {
    mutation.mutate({ [key]: val });
  };

  const FONT_OPTIONS: { value: "small" | "medium" | "large"; label: string }[] = [
    { value: "small",  label: "Small"  },
    { value: "medium", label: "Medium" },
    { value: "large",  label: "Large"  },
  ];

  const sampleSize = fontSize === "small" ? "text-xs" : fontSize === "large" ? "text-base" : "text-sm";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Appearance */}
        <Card>
          <CardTitle icon={Sun} label="Appearance" />
          <div className="flex items-center gap-2 mb-3">
            {[
              { key: "light" as const, icon: Sun,     label: "Light" },
              { key: "dark"  as const, icon: Monitor, label: "Dark"  },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => setTheme(key)}
                className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-xl border text-xs font-medium transition-all ${
                  (isDark ? "dark" : "light") === key
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon size={20} />
                {label}
                {(isDark ? "dark" : "light") === key && <span className="text-[10px] text-primary/70">Active</span>}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
            Dark mode is active across all dashboard pages. Your preference is saved automatically.
          </p>
        </Card>

        {/* Font size */}
        <Card>
          <CardTitle icon={Type} label="Font Size" />
          <p className="text-xs text-muted-foreground -mt-2 mb-3">Adjust text size for better readability.</p>
          <div className="flex items-center gap-2 mb-3">
            {FONT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setFontSize(opt.value); updatePref("fontSize", opt.value); }}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border transition-all ${
                  fontSize === opt.value
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <span className={`font-heading font-bold ${opt.value === "small" ? "text-sm" : opt.value === "large" ? "text-2xl" : "text-lg"}`}>
                  Aa
                </span>
                <span className="text-xs font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
          <div className="bg-muted/50 rounded-lg px-3 py-2.5 border border-border">
            <p className={`text-muted-foreground ${sampleSize}`}>
              "Learn Mathematics at your own pace with MSCE Learn."
            </p>
          </div>
        </Card>
      </div>

      {/* Accessibility */}
      <Card>
        <CardTitle icon={Monitor} label="Accessibility" />
        <p className="text-xs text-muted-foreground -mt-2 mb-1">Options to improve your experience.</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8">
          <Toggle enabled={reduceMotion} onChange={(v) => { setReduceMotion(v); updatePref("reduceMotion", v); }} label="Reduce Motion"      description="Minimize animations across the app"         />
          <Toggle enabled={highContrast} onChange={(v) => { setHighContrast(v); updatePref("highContrast", v); }} label="High Contrast Mode"  description="Increase contrast for better visibility"    />
        </div>
      </Card>
    </div>
  );
}

/* --- Security section --- */
function SecuritySection() {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { logout } = useAuth();
  const navigate   = useNavigate();
  const queryClient = useQueryClient();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ["sessions"],
    queryFn: getSessions,
  });

  const revokeMutation = useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    }
  });

  function handleLogout() {
    setLoggingOut(true);
    logout();
    navigate("/login", { replace: true });
  }

  function DeviceIcon({ type }: { type: string }) {
    return type.toLowerCase().includes("mobile")
      ? <Smartphone size={15} className="text-muted-foreground" />
      : <Laptop size={15} className="text-muted-foreground" />;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Active sessions */}
        <Card>
          <CardTitle icon={Monitor} label="Active Sessions" />
          {isLoading ? (
            <div className="py-10 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : (
            <div className="space-y-0">
              {sessions?.map((d, i) => (
                <div key={d.id} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-muted`}>
                    <DeviceIcon type={d.device_name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-foreground">{d.device_name}</p>
                      {i === 0 && (
                        <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">Current</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {d.os} · {d.location} · {new Date(d.last_active).toLocaleDateString()}
                    </p>
                  </div>
                  {i !== 0 && (
                    <button 
                      onClick={() => revokeMutation.mutate(d.id)}
                      disabled={revokeMutation.isPending}
                      className="shrink-0 text-xs font-medium text-destructive border border-destructive/20 px-2.5 py-1.5 rounded-lg hover:bg-destructive/5 transition-colors disabled:opacity-50"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <button className="mt-3 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1.5">
            <LogOut size={12} /> Sign out of all other sessions
          </button>
        </Card>

        {/* Account security */}
        <Card>
          <CardTitle icon={Shield} label="Account Security" />
          <div className="space-y-3 mb-4">
            {[
              { label: "Strong password set",       done: true  },
              { label: "Email address verified",    done: true  },
              { label: "Two-factor authentication", done: false },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${item.done ? "bg-primary/10" : "bg-muted"}`}>
                  {item.done
                    ? <Check size={12} className="text-primary" />
                    : <X size={12} className="text-muted-foreground" />
                  }
                </div>
                <p className={`text-sm flex-1 ${item.done ? "text-foreground" : "text-muted-foreground"}`}>{item.label}</p>
                {!item.done && (
                  <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 px-1.5 py-0.5 rounded-full shrink-0">
                    Enable
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="bg-muted/50 rounded-xl p-3 border border-border">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs font-medium text-foreground">Security strength</p>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Fair</span>
            </div>
            <div className="bg-muted/60 rounded-full h-2">
              <div className="h-2 rounded-full bg-amber-400 transition-all" style={{ width: "66%" }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">Enable 2FA to improve your score.</p>
          </div>
        </Card>
      </div>

      {/* Logout */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-heading font-semibold text-foreground text-sm flex items-center gap-1.5 mb-1">
              <SignOutIcon size={14} /> Sign Out
            </h3>
            <p className="text-xs text-muted-foreground">
              You will be signed out of your account on this device. Your progress is always saved.
            </p>
          </div>

          {showLogoutConfirm ? (
            <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 sm:min-w-72">
              <p className="text-sm font-semibold text-foreground mb-1">Sure you want to sign out?</p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground border border-border px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <X size={12} /> Cancel
                </button>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex items-center gap-1.5 text-xs font-semibold text-white bg-destructive px-4 py-2 rounded-lg hover:bg-destructive/90 transition-colors disabled:opacity-70"
                >
                  <SignOutIcon size={13} /> {loggingOut ? "Signing out…" : "Yes, Sign Out"}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="shrink-0 flex items-center gap-2 text-sm font-semibold text-destructive border border-destructive/20 px-4 py-2.5 rounded-xl hover:bg-destructive/5 transition-colors"
            >
              <SignOutIcon size={18} /> Sign Out
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* --- Main page --- */
export default function Settings() {
  const [activeSection, setActiveSection] = useState<SectionId>("account");
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("Settings");
    setSubtitle("Manage your account, preferences and security");
  }, [setTitle, setSubtitle]);

  function renderSection() {
    switch (activeSection) {
      case "account":       return <AccountSection />;
      case "notifications": return <NotificationsSection />;
      case "preferences":   return <PreferencesSection />;
      case "security":      return <SecuritySection />;
    }
  }

  return (
    <div className="w-full min-w-0">
      <div className="p-3 sm:p-4 lg:p-6 space-y-4">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
            <ChevronRight size={11} />
            <span className="text-foreground font-medium">Settings</span>
          </nav>

          {/* Mobile section nav chips */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -mx-3 px-3 scrollbar-none">
            {SECTIONS.map((s) => {
              const active = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`shrink-0 flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-full border transition-all ${
                    active
                      ? "bg-primary text-white border-primary"
                      : "bg-card text-muted-foreground border-border hover:bg-muted"
                  }`}
                >
                  <s.icon size={13} />
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Desktop: left nav + right content */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-start">

            {/* Desktop section nav */}
            <aside className="hidden lg:flex flex-col w-56 shrink-0 bg-card rounded-xl border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Settings</p>
              </div>
              <nav className="p-2 space-y-0.5">
                {SECTIONS.map((s) => {
                  const active = activeSection === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveSection(s.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                        active
                          ? "bg-primary text-white shadow-md shadow-primary/20"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <s.icon size={18} active={active} color={active ? "white" : undefined} className="shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-tight">{s.label}</p>
                        <p className={`text-xs mt-0.5 truncate ${active ? "text-white/70" : "text-muted-foreground"}`}>
                          {s.description}
                        </p>
                      </div>
                      <ChevronRight size={13} className={`ml-auto shrink-0 ${active ? "text-white/60" : "text-muted-foreground/40"}`} />
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {renderSection()}
            </div>

          </div>
      </div>
    </div>
  );
}
