import { useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  BookOpen, FileQuestion, Bot, CreditCard,
  Bell, CheckCheck, BookMarked, Loader2,
} from "lucide-react";
import { useNotifications, type NotifType } from "@/contexts/NotificationsContext";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";

/* -- Icon + colour per notification type -- */
function notifMeta(type: NotifType) {
  switch (type) {
    case "lesson":       return { icon: BookOpen,    bg: "bg-blue-50 dark:bg-blue-950/40",    color: "text-blue-500"   };
    case "quiz":         return { icon: FileQuestion, bg: "bg-primary/10",                     color: "text-primary"    };
    case "ai":           return { icon: Bot,          bg: "bg-purple-50 dark:bg-purple-950/40", color: "text-purple-500" };
    case "payment":      return { icon: CreditCard,   bg: "bg-amber-50 dark:bg-amber-950/40",  color: "text-amber-500"  };
    case "announcement": return { icon: Bell,         bg: "bg-muted",                           color: "text-muted-foreground" };
  }
}

/* -- Group notifications by recency label -- */
function groupByTime(notifications: ReturnType<typeof useNotifications>["notifications"]) {
  const today: typeof notifications    = [];
  const yesterday: typeof notifications = [];
  const earlier: typeof notifications   = [];
  for (const n of notifications) {
    if (n.time.includes("ago") || n.time === "Just now")  today.push(n);
    else if (n.time === "Yesterday")                       yesterday.push(n);
    else                                                   earlier.push(n);
  }
  return [
    { label: "Today",     items: today     },
    { label: "Yesterday", items: yesterday },
    { label: "Earlier",   items: earlier   },
  ].filter(g => g.items.length > 0);
}

export default function Notifications() {
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications();
  const groups = groupByTime(notifications);
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("Notifications");
    setSubtitle("Stay up to date with your learning");
  }, [setTitle, setSubtitle]);

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-5">

        {/* Header actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0
                ? <><span className="font-semibold text-foreground">{unreadCount}</span> unread notification{unreadCount !== 1 ? "s" : ""}</>
                : "All caught up!"}
            </p>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
              >
                <CheckCheck size={14} /> Mark all as read
              </button>
            )}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={28} className="text-primary animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && notifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-3xl mb-4">
              🔔
            </div>
            <h3 className="font-heading font-bold text-foreground text-base mb-1">No notifications yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              Start learning to receive updates, quiz reminders, and helpful tips here.
            </p>
          </div>
        )}

        {/* Grouped notification list */}
        {!loading && groups.map(group => (
          <section key={group.label}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              {group.label}
            </p>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              {group.items.map((notif, i) => {
                const meta = notifMeta(notif.type);
                const Icon = meta.icon;
                return (
                  <Link
                    key={notif.id}
                    to={notif.href}
                    onClick={() => markRead(notif.id)}
                    className={`flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 ${
                      i < group.items.length - 1 ? "border-b border-border" : ""
                    } ${!notif.read ? "bg-primary/[0.03]" : ""}`}
                  >
                    {/* Icon */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.bg}`}>
                      <Icon size={16} className={meta.color} />
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-snug ${!notif.read ? "font-semibold text-foreground" : "font-medium text-foreground/80"}`}>
                        {notif.title}
                      </p>
                      {notif.message && (
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">{notif.message}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                    </div>

                    {/* Unread dot */}
                    {!notif.read && (
                      <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5" />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {/* Footer CTA */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <Link
              to="/courses"
              className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <BookMarked size={13} /> Browse Courses
            </Link>
            <span className="text-border">·</span>
            <Link
              to="/quizzes"
              className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <FileQuestion size={13} /> Take a Quiz
            </Link>
          </div>
        )}

    </div>
  );
}
