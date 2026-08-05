import { useState, useEffect, type FormEvent } from "react";
import { X, Loader2, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import type { ScheduleSession } from "@/lib/api";

interface Course { id: string; title: string; }
interface Lesson { id: string; title: string; lesson_order: number; }

interface Props {
  mode: "add" | "edit";
  initialDate?: string;
  initialTime?: string;
  session?: ScheduleSession | null;
  courses: Course[];
  lessons: Record<string, Lesson[]>;
  onLoadLessons: (courseId: string) => void;
  onSave: (data: {
    title: string; courseId: string; lessonId: string;
    date: string; time: string;
  }) => void;
  onClose: () => void;
  saving: boolean;
}

export default function SessionModal({
  mode, initialDate, initialTime, session, courses, lessons,
  onLoadLessons, onSave, onClose, saving,
}: Props) {
  const today = format(new Date(), "yyyy-MM-dd");

  const [title,    setTitle]    = useState(session?.title    ?? "");
  const [courseId, setCourseId] = useState(session?.course_id ?? "");
  const [lessonId, setLessonId] = useState(session?.lesson_id ?? "");
  const [date,     setDate]     = useState(session?.date      ?? initialDate ?? today);
  const [time,     setTime]     = useState(session?.time?.slice(0, 5) ?? initialTime ?? "08:00");
  const [error,    setError]    = useState("");

  useEffect(() => {
    if (courseId) onLoadLessons(courseId);
  }, [courseId]);

  useEffect(() => {
    if (courseId && !title) {
      const course = courses.find(c => c.id === courseId);
      if (course) setTitle(course.title);
    }
  }, [courseId]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Please enter a session title."); return; }
    if (!date)         { setError("Please select a date."); return; }
    if (!time)         { setError("Please select a time."); return; }
    setError("");
    onSave({ title: title.trim(), courseId, lessonId, date, time });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-background rounded-2xl shadow-2xl w-full max-w-md p-6 border border-border">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">
            {mode === "add" ? "Schedule a Study Session" : "Edit Session"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Subject (optional)</label>
            <div className="relative">
              <select
                value={courseId}
                onChange={e => { setCourseId(e.target.value); setLessonId(""); }}
                className="w-full rounded-xl border border-border bg-background pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="">— General study session —</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Lesson */}
          {courseId && (lessons[courseId]?.length ?? 0) > 0 && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Specific Lesson (optional)</label>
              <div className="relative">
                <select
                  value={lessonId}
                  onChange={e => setLessonId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer"
                >
                  <option value="">— Any lesson —</option>
                  {(lessons[courseId] ?? []).map(l => (
                    <option key={l.id} value={l.id}>
                      Lesson {l.lesson_order}: {l.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          )}

          {/* Session Title */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Session Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Study Mathematics"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={mode === "add" ? today : undefined}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Time</label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">{error}</p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "add" ? "Schedule" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
