import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { getMyNotifications, DbNotification } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export type NotifType = "lesson" | "quiz" | "ai" | "payment" | "announcement";

export type Notification = {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  href: string;
};

const READ_KEY = "msce_notif_read";

function loadReadIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch {}
  return new Set();
}

function saveReadIds(ids: Set<string>) {
  localStorage.setItem(READ_KEY, JSON.stringify([...ids]));
}

function inferType(title: string, message: string): NotifType {
  const text = `${title} ${message}`.toLowerCase();
  if (text.includes("quiz") || text.includes("exam") || text.includes("test")) return "quiz";
  if (text.includes("payment") || text.includes("subscription") || text.includes("plan") || text.includes("paid")) return "payment";
  if (text.includes("ai") || text.includes("tutor") || text.includes("assistant")) return "ai";
  if (text.includes("lesson") || text.includes("course") || text.includes("subject") || text.includes("learning")) return "lesson";
  return "announcement";
}

function formatTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diff = Math.floor((now - then) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;

  const diffDays = Math.floor(diff / 86400);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(isoString).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function toUiNotification(db: DbNotification, readIds: Set<string>): Notification {
  return {
    id: db.id,
    type: inferType(db.title, db.message),
    title: db.title,
    message: db.message,
    time: formatTime(db.created_at),
    read: readIds.has(db.id),
    href: "/notifications",
  };
}

type NotifCtx = {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  markRead: (id: string) => void;
  markAllRead: () => void;
};

const Ctx = createContext<NotifCtx | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [dbNotifs, setDbNotifs] = useState<DbNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(loadReadIds);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      setDbNotifs([]);
      return;
    }
    setLoading(true);
    getMyNotifications()
      .then(setDbNotifs)
      .catch(() => setDbNotifs([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated, authLoading]);

  const notifications = dbNotifs.map(n => toUiNotification(n, readIds));
  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = useCallback((id: string) => {
    setReadIds(prev => {
      const next = new Set(prev);
      next.add(id);
      saveReadIds(next);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds(prev => {
      const next = new Set(prev);
      dbNotifs.forEach(n => next.add(n.id));
      saveReadIds(next);
      return next;
    });
  }, [dbNotifs]);

  return (
    <Ctx.Provider value={{ notifications, unreadCount, loading, markRead, markAllRead }}>
      {children}
    </Ctx.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
