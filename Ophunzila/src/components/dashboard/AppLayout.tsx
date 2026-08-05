import { useState, useRef, useEffect, type ReactNode } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Bot, FileQuestion, User,
  Bell, Search, Settings, TrendingUp, Home, Menu, X,
  BookOpen as BookOpen2, CreditCard, CheckCheck, ChevronRight, LogOut, CalendarDays,
  FlaskConical, GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";
import { useNotifications, type NotifType } from "@/contexts/NotificationsContext";
import { useAuth } from "@/contexts/AuthContext";

import DashboardNavIcon from "@/assets/customIcons/dashboardicons/DashboardNavIcon";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";
import ProgressNavIcon from "@/assets/customIcons/dashboardicons/ProgressNavIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import PaymentNavIcon from "@/assets/customIcons/dashboardicons/PaymentNavIcon";
import ProfileNavIcon from "@/assets/customIcons/dashboardicons/ProfileNavIcon";
import SettingsNavIcon from "@/assets/customIcons/dashboardicons/SettingsNavIcon";
import ExperimentsNavIcon from "@/assets/customIcons/dashboardicons/ExperimentsNavIcon";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";
import NotificationBellIcon from "@/assets/customIcons/dashboardicons/NotificationBellIcon";
import SignOutIcon from "@/assets/customIcons/dashboardicons/SignOutIcon";
import HamburgerMenuIcon from "@/assets/customIcons/generalicons/HamburgerMenuIcon";
import CloseSidebarIcon from "@/assets/customIcons/generalicons/CloseSidebarIcon";
import DiscussNavIcon from "@/assets/customIcons/dashboardicons/DiscussNavIcon";



/* -- Nav items -- */
const sideNavItems = [
  { icon: DashboardNavIcon,   label: "Dashboard",   href: "/dashboard" },
  { icon: SubjectsIcon,       label: "Subjects",    href: "/courses"   },
  { icon: ExperimentsNavIcon, label: "Experiments", href: "/experiments" },
  { icon: DiscussNavIcon,     label: "Discussions", href: "/discussions" },
  { icon: CalendarNavIcon,    label: "Schedule",    href: "/schedule"  },
  { icon: ProgressNavIcon,    label: "Progress",    href: "/progress"  },
  { icon: AIAvatarNavIcon,    label: "AI Tutor",    href: "/ai-tutor"  },
  { icon: QuizNavIcon,        label: "Quizzes",     href: "/quizzes"   },
  { icon: PaymentNavIcon,     label: "Payments",    href: "/payments"  },
];

const mobileNavItems = [
  { icon: DashboardNavIcon, label: "Home",     href: "/dashboard" },
  { icon: SubjectsIcon,     label: "Subjects",  href: "/courses"   },
  { icon: AIAvatarNavIcon,  label: "AI Tutor", href: "/ai-tutor"  },
  { icon: ProgressNavIcon,  label: "Progress", href: "/progress"  },
];

/* -- Notification icon map -- */
function notifIcon(type: NotifType) {
  switch (type) {
    case "lesson":       return { Icon: SubjectsIcon,    bg: "bg-blue-50 dark:bg-blue-950/40",    color: "text-blue-500"   };
    case "quiz":         return { Icon: QuizNavIcon,      bg: "bg-primary/10",                    color: "text-primary"    };
    case "ai":           return { Icon: AIAvatarNavIcon,  bg: "bg-purple-50 dark:bg-purple-950/40", color: "text-purple-500" };
    case "payment":      return { Icon: PaymentNavIcon,   bg: "bg-amber-50 dark:bg-amber-950/40", color: "text-amber-500"  };
    case "announcement":
    default:             return { Icon: SettingsNavIcon,  bg: "bg-muted",                         color: "text-muted-foreground" };
  }
}

/* -- Props -- */
interface AppLayoutProps {
  children: ReactNode;
  title: ReactNode;
  subtitle?: string;
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
  headerRight?: ReactNode;
  noPadding?: boolean;
}

export default function AppLayout({
  children,
  title,
  subtitle,
  searchPlaceholder = "Search...",
  onSearch,
  headerRight,
  noPadding = false,
}: AppLayoutProps) {
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const { pathname }                          = useLocation();
  const { isDark }                            = useTheme();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const { user, logout }                      = useAuth();
  const navigate                              = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  /* Close dropdown on outside click */
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const Sidebar = ({ onClose }: { onClose?: () => void }) => (
    <div className="relative h-full flex flex-col overflow-hidden">
      {/* Decorative Geometry Elements */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 bg-primary/10 rounded-full pointer-events-none" />
      <div className="absolute bottom-24 -left-12 w-28 h-28 bg-primary/8 rounded-full pointer-events-none" />
      <div className="absolute top-1/3 -right-6 w-16 h-16 border-2 border-primary/5 rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-32 h-32 border border-primary/5 rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 border border-primary/5 rounded-full pointer-events-none" />
      {/* Subtle dotted pattern hint */}
      <div className="absolute top-20 left-4 w-12 h-12 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '8px 8px' }} />
      
      <div className="px-5 py-5 border-b border-border flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
        </Link>
        {onClose && (
          <button onClick={onClose} className="p-0.5 rounded-lg hover:bg-muted transition-colors">
            <CloseSidebarIcon size={24} active />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {sideNavItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {(() => {
                const Icon = item.icon;
                return <Icon size={20} active={active} color={active ? "white" : undefined} />;
              })()}
              {item.label}
            </Link>
          );
        })}
        <div className="pt-2 mt-2 border-t border-border space-y-0.5">
          <Link
            to="/settings"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/settings"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <SettingsNavIcon size={20} active={pathname === "/settings"} color={pathname === "/settings" ? "white" : undefined} />
            Settings
          </Link>
          <button
            onClick={() => { onClose?.(); void handleLogout(); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <SignOutIcon size={18} />
            Sign Out
          </button>
        </div>

        {/* User Profile Mini Card */}
        <div className="mt-auto px-3 py-4 border-t border-border bg-muted/20">
          <Link to="/profile" onClick={onClose} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 overflow-hidden shrink-0">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{user?.name?.slice(0, 2).toUpperCase() || "?"}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">{user?.name || "Student"}</p>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Free Plan</p>
            </div>
            <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </nav>
    </div>
  );

  /* -- Notification dropdown panel -- */
  const preview = notifications.slice(0, 5);

  const NotifDropdown = () => (
    <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="font-heading font-semibold text-foreground text-sm">Notifications</span>
        {unreadCount > 0 && (
          <button
            onClick={(e) => { e.stopPropagation(); markAllRead(); }}
            className="flex items-center gap-1 text-xs text-primary font-medium hover:text-primary/80 transition-colors"
          >
            <CheckCheck size={12} /> Mark all read
          </button>
        )}
      </div>

      {/* List */}
      {preview.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
          <Bell className="w-10 h-10 text-muted-foreground/30 mb-2" />
          <p className="text-xs font-medium text-foreground">No notifications yet</p>
          <p className="text-xs text-muted-foreground mt-0.5">Start learning to get updates here.</p>
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto">
          {preview.map((notif, i) => {
            const { Icon, bg, color } = notifIcon(notif.type);
            return (
              <Link
                key={notif.id}
                to={notif.href}
                onClick={() => { markRead(notif.id); setNotifOpen(false); }}
                className={`flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors ${
                  i < preview.length - 1 ? "border-b border-border" : ""
                } ${!notif.read ? "bg-primary/[0.03]" : ""}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${bg}`}>
                  <Icon size={14} className={color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs leading-snug ${!notif.read ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{notif.time}</p>
                </div>
                {!notif.read && (
                  <div className="w-1.5 h-1.5 bg-primary rounded-full shrink-0 mt-1.5" />
                )}
              </Link>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-border px-4 py-2.5">
        <Link
          to="/notifications"
          onClick={() => setNotifOpen(false)}
          className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-primary hover:text-primary/80 transition-colors py-1"
        >
          View all notifications <ChevronRight size={12} />
        </Link>
      </div>
    </div>
  );

  /* ---------------------------------------- */
  return (
    <div 
      className={`min-h-screen font-body flex${isDark ? " dark bg-background" : ""}`}
      style={!isDark ? { background: "#d4f0e2" } : undefined}
    >
      {/* Decorative blobs (light mode only) */}
      {!isDark && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <svg className="absolute -top-24 -left-28 w-[380px] h-[340px] opacity-50" viewBox="0 0 380 340" fill="none">
            <ellipse cx="160" cy="160" rx="160" ry="145" fill="#a8dfc0" />
          </svg>
          <svg className="absolute -bottom-20 -right-20 w-[320px] h-[300px] opacity-45" viewBox="0 0 320 300" fill="none">
            <ellipse cx="150" cy="150" rx="150" ry="135" fill="#a8dfc0" />
          </svg>
          <svg className="absolute top-8 right-[38%] w-[110px] h-[100px] opacity-40" viewBox="0 0 110 100" fill="none">
            <ellipse cx="55" cy="50" rx="55" ry="50" fill="#b6e4c8" />
          </svg>
          <svg className="absolute top-[42%] left-8 w-[60px] h-[60px] opacity-55" viewBox="0 0 60 60" fill="none">
            <circle cx="12" cy="30" r="7" fill="#7ecba0" />
            <circle cx="35" cy="14" r="5" fill="#7ecba0" />
            <circle cx="50" cy="42" r="4" fill="#7ecba0" />
          </svg>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-card border-r border-border shrink-0 fixed top-0 left-0 h-full z-30">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay — always mounted, animated in/out */}
      <div
        className={`lg:hidden fixed inset-0 z-40 flex transition-all duration-300 ${
          sidebarOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
            sidebarOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setSidebarOpen(false)}
        />
        <aside
          className={`relative w-56 bg-card h-full flex flex-col z-50 shadow-xl transition-transform duration-300 ease-in-out ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar onClose={() => setSidebarOpen(false)} />
        </aside>
      </div>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col lg:ml-56 min-h-screen pb-20 lg:pb-0">

        {/* Fixed top bar */}
        <header className="bg-card border-b border-border px-4 lg:px-6 py-3.5 flex items-center gap-3 fixed top-0 left-0 right-0 lg:left-56 z-20">
          <button
            className="lg:hidden p-1 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <HamburgerMenuIcon size={24} active={sidebarOpen} />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="font-heading font-bold text-foreground text-base lg:text-lg leading-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-muted-foreground hidden sm:block">{subtitle}</p>
            )}
          </div>

          {onSearch && (
            <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-2 w-52">
              <Search size={14} className="text-muted-foreground shrink-0" />
              <input
                className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-full"
                placeholder={searchPlaceholder}
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
          )}

          {headerRight}

          {/* Bell icon + dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(o => !o)}
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <NotificationBellIcon size={20} active={notifOpen || unreadCount > 0} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-destructive text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            <div
              className={`transition-all duration-200 origin-top-right ${
                notifOpen
                  ? "opacity-100 scale-100 pointer-events-auto"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <NotifDropdown />
            </div>
          </div>

          <div className="h-8 w-[1px] bg-border mx-1" />

          {/* User Profile circle */}
          <Link to="/profile" className="flex items-center gap-3 pl-1 group">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-foreground leading-none group-hover:text-primary transition-colors">{user?.name?.split(" ")[0] || "Student"}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Grade {user?.grade || "—"}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary/10 border-2 border-transparent group-hover:border-primary/40 transition-all overflow-hidden flex items-center justify-center text-xs font-bold text-primary">
               {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{user?.name?.slice(0, 2).toUpperCase() || "?"}</span>
              )}
            </div>
          </Link>
        </header>

        {/* Spacer below fixed header */}
        <div className="h-[57px] shrink-0" />

        {/* Page content */}
        <main className={cn(
          "flex-1 relative z-10",
          noPadding ? "overflow-hidden" : "overflow-x-hidden px-3 sm:px-4 lg:px-6 py-4 lg:py-6"
        )}>{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30 flex">
        {mobileNavItems.map((item, i) => {
          const active   = pathname === item.href;
          const isCentre = i === 2;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors relative ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {isCentre ? (
                <div className={`w-10 h-10 rounded-full flex items-center justify-center -mt-5 border-4 border-background transition-colors ${
                  active ? "bg-primary shadow-lg shadow-primary/20" : "bg-primary/10"
                }`}>
                  <item.icon size={22} active={active} />
                </div>
              ) : (
                <item.icon size={20} active={active} />
              )}
              <span className={`text-xs font-medium ${isCentre ? "mt-1" : ""}`}>{item.label}</span>
              {active && !isCentre && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
