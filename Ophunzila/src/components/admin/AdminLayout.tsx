import { useState, type ReactNode } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Layers, BookOpen, FileText, HelpCircle,
  Users, CreditCard, Bell, Menu, X, LogOut, ShieldCheck, FlaskConical, Sparkles,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",     href: "/admin" },
  { icon: Layers,          label: "Levels",         href: "/admin/levels" },
  { icon: BookOpen,        label: "Subjects",       href: "/admin/subjects" },
  { icon: FileText,        label: "Lessons",        href: "/admin/lessons" },
  { icon: Sparkles,        label: "Elite Builder",  href: "/admin/lessons", badge: "AI" },
  { icon: FlaskConical,    label: "Lab Builder",    href: "/admin/experiments" },
  { icon: HelpCircle,      label: "Quizzes",        href: "/admin/quizzes" },
  { icon: Users,           label: "Students",       href: "/admin/students" },
  { icon: CreditCard,      label: "Payments",       href: "/admin/payments" },
  { icon: Bell,            label: "Notifications",  href: "/admin/notifications" },
];

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
}

export default function AdminLayout({ children, title, subtitle, headerRight }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const SidebarInner = ({ onClose }: { onClose?: () => void }) => (
    <>
      <div className="px-5 py-5 border-b border-border flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2">
          <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
          <div>
            <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Admin Panel</span>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isElite = item.label === "Elite Builder";
          let active = false;
          
          if (item.href === "/admin") {
            active = pathname === "/admin";
          } else if (item.label === "Lessons") {
            active = pathname.startsWith("/admin/lessons") && !pathname.includes("elite-build");
          } else if (isElite) {
            active = pathname.includes("elite-build");
          } else {
            active = pathname === item.href || pathname.startsWith(item.href + "/");
          }

          return (
            <Link
              key={item.label}
              to={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isElite
                  ? active
                    ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md"
                    : "bg-violet-500/10 text-violet-500 hover:bg-violet-500/20"
                  : active
                  ? "bg-foreground text-white shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon size={17} className={isElite && !active ? "text-violet-500" : undefined} />
              <span className="flex-1">{item.label}</span>
              {(item as { badge?: string }).badge && (
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
                  isElite && active 
                    ? "bg-white/20 text-white border-white/30" 
                    : "bg-violet-500/20 text-violet-500 border-violet-500/30"
                }`}>
                  {(item as { badge?: string }).badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4 space-y-0.5 border-t border-border pt-3">
        <button
          onClick={() => { onClose?.(); void handleLogout(); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background font-body flex">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-card border-r border-border shrink-0 fixed top-0 left-0 h-full z-30">
        <SidebarInner />
      </aside>

      {/* Mobile sidebar overlay */}
      <div className={`lg:hidden fixed inset-0 z-40 flex transition-all duration-300 ${sidebarOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div
          className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${sidebarOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setSidebarOpen(false)}
        />
        <aside className={`relative w-56 bg-card h-full flex flex-col z-50 shadow-xl transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <SidebarInner onClose={() => setSidebarOpen(false)} />
        </aside>
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col lg:ml-56 min-h-screen">

        {/* Fixed top bar */}
        <header className="bg-card border-b border-border px-4 lg:px-6 py-3.5 flex items-center gap-3 fixed top-0 left-0 right-0 lg:left-56 z-20">
          <button
            className="lg:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} className="text-foreground" />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="font-heading font-bold text-foreground text-base lg:text-lg leading-tight truncate">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground hidden sm:block">{subtitle}</p>}
          </div>

          {headerRight}

          <div className="flex items-center gap-2 ml-2">
            <div className="hidden sm:flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-lg px-3 py-1.5">
              <ShieldCheck size={14} className="text-primary shrink-0" />
              <span className="text-xs font-semibold text-primary">{user?.name ?? "Admin"}</span>
            </div>
          </div>
        </header>

        {/* Spacer below fixed header */}
        <div className="h-[57px] shrink-0" />

        {/* Page content */}
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
