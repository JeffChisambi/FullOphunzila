import { type ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Users, BookOpen, FileText, TrendingUp, Plus, ArrowRight, Beaker } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getAdminStats } from "@/lib/api";

function StatCard({ icon: Icon, label, value, color, bg }: {
  icon: ElementType; label: string; value: number | string; color: string; bg: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-2xl font-heading font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

const quickActions = [
  { label: "Create Subject",   href: "/admin/subjects",  icon: BookOpen, desc: "Add a new subject to a level" },
  { label: "Add Lesson",       href: "/admin/lessons",   icon: FileText, desc: "Create lesson content"         },
  { label: "Lab Builder",      href: "/admin/experiments",icon: Beaker,   desc: "Visual SVG layout editor"      },
  { label: "Manage Quizzes",   href: "/admin/quizzes",   icon: Plus,     desc: "Build MCQ quizzes"             },
];

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: getAdminStats,
  });

  return (
    <AdminLayout title="Dashboard" subtitle="Platform overview and quick actions">
      <div className="p-4 lg:p-6 space-y-6">

        {/* Stats */}
        <section>
          <h2 className="font-heading font-semibold text-foreground mb-3">Platform Summary</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-5 h-24 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard icon={Users}     label="Total Students"      value={stats?.total_students ?? 0}      color="text-blue-600"   bg="bg-blue-50 dark:bg-blue-950/40" />
              <StatCard icon={BookOpen}  label="Total Subjects"      value={stats?.total_subjects ?? 0}      color="text-primary"    bg="bg-primary/10" />
              <StatCard icon={FileText}  label="Total Lessons"       value={stats?.total_lessons ?? 0}       color="text-purple-600" bg="bg-purple-50 dark:bg-purple-950/40" />
              <StatCard icon={TrendingUp} label="Active Enrollments" value={stats?.active_enrollments ?? 0}  color="text-amber-600"  bg="bg-amber-50 dark:bg-amber-950/40" />
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section>
          <h2 className="font-heading font-semibold text-foreground mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                to={action.href}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 hover:shadow-sm transition-all group flex flex-col gap-3"
              >
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <action.icon size={18} className="text-primary" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{action.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                </div>
                <div className="mt-auto flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Go <ArrowRight size={12} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Navigation cards */}
        <section>
          <h2 className="font-heading font-semibold text-foreground mb-3">Manage</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { href: "/admin/students",     label: "Students",      desc: "View enrolled students & progress", icon: Users },
              { href: "/admin/payments",     label: "Payments",      desc: "Track and verify payments",         icon: TrendingUp },
              { href: "/admin/notifications",label: "Notifications", desc: "Send announcements to students",    icon: BookOpen },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 hover:shadow-sm transition-all group flex items-center gap-4"
              >
                <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center shrink-0">
                  <item.icon size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-semibold text-foreground text-sm">{item.label}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.desc}</p>
                </div>
                <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
