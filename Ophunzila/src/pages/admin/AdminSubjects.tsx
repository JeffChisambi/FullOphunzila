import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, BookOpen, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  getLevels, getAdminCourses, adminCreateCourse, adminUpdateCourse,
  adminDeleteCourse, adminPublishCourse, ApiCourse, Level,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

function CourseForm({ levels, init, onSubmit, loading, onCancel }: {
  levels: Level[]; init?: Partial<ApiCourse>; loading: boolean;
  onSubmit: (v: { title: string; description: string; levelId: string }) => void;
  onCancel: () => void;
}) {
  const [title,       setTitle]       = useState(init?.title ?? "");
  const [description, setDescription] = useState(init?.description ?? "");
  const [levelId,     setLevelId]     = useState(init?.level_id ?? "");

  return (
    <div className="space-y-4 py-2">
      <div className="space-y-1.5">
        <Label>Subject Title</Label>
        <Input placeholder="e.g. Biology" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
        <Textarea placeholder="Brief description…" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Level</Label>
        <Select value={levelId} onValueChange={setLevelId}>
          <SelectTrigger><SelectValue placeholder="Select level…" /></SelectTrigger>
          <SelectContent>
            {levels.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSubmit({ title: title.trim(), description: description.trim(), levelId })}
          disabled={!title.trim() || !levelId || loading}>
          {loading ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}

export default function AdminSubjects() {
  const qc = useQueryClient();
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [createOpen,  setCreateOpen]  = useState(false);
  const [editCourse,  setEditCourse]  = useState<ApiCourse | null>(null);
  const [deleteCourse, setDeleteCourse] = useState<ApiCourse | null>(null);

  const { data: levels = [] } = useQuery({ queryKey: ["levels"], queryFn: getLevels });
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["admin-courses", filterLevel],
    queryFn: () => getAdminCourses(filterLevel !== "all" ? filterLevel : undefined),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-courses"] });

  const createMut = useMutation({
    mutationFn: adminCreateCourse,
    onSuccess: () => { invalidate(); toast.success("Subject created."); setCreateOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, ...rest }: { id: string; title: string; description: string; levelId: string }) => adminUpdateCourse(id, rest),
    onSuccess: () => { invalidate(); toast.success("Subject updated."); setEditCourse(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: adminDeleteCourse,
    onSuccess: () => { invalidate(); toast.success("Subject deleted."); setDeleteCourse(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const publishMut = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) => adminPublishCourse(id, published),
    onSuccess: () => { invalidate(); toast.success("Publish status updated."); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminLayout title="Subjects" subtitle="Manage courses and subjects across all levels">
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {levels.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex-1" />
          <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-2 w-full sm:w-auto">
            <Plus size={15} /> Create Subject
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-card border border-border rounded-xl animate-pulse" />)}</div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <BookOpen size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">No subjects found</p>
            <p className="text-sm text-muted-foreground mb-4">Create the first subject for this level.</p>
            <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-2"><Plus size={15} /> Create Subject</Button>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Subject</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">Level</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Lessons</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course, i) => (
                  <tr key={course.id} className={`${i < courses.length - 1 ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors`}>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-foreground">{course.title}</p>
                        {course.description && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{course.description}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{course.level_name}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{course.lesson_count ?? 0}</td>
                    <td className="px-4 py-3">
                      <Badge variant={course.is_published ? "default" : "secondary"} className={course.is_published ? "bg-primary/15 text-primary border-primary/30 hover:bg-primary/20" : ""}>
                        {course.is_published ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button size="icon" variant="ghost" className="h-8 w-8"
                          title={course.is_published ? "Unpublish" : "Publish"}
                          onClick={() => publishMut.mutate({ id: course.id, published: !course.is_published })}>
                          {course.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditCourse(course)}>
                          <Pencil size={14} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteCourse(course)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Create Subject</DialogTitle>
            <DialogDescription>Add a new subject and assign it to a level.</DialogDescription>
          </DialogHeader>
          <CourseForm levels={levels} loading={createMut.isPending}
            onSubmit={(v) => createMut.mutate(v)} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editCourse} onOpenChange={() => setEditCourse(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Edit Subject</DialogTitle>
          </DialogHeader>
          {editCourse && (
            <CourseForm levels={levels} init={editCourse} loading={updateMut.isPending}
              onSubmit={(v) => updateMut.mutate({ id: editCourse.id, ...v })}
              onCancel={() => setEditCourse(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteCourse} onOpenChange={() => setDeleteCourse(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">Delete Subject?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteCourse?.title}</strong> and all its lessons. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteCourse && deleteMut.mutate(deleteCourse.id)}>
              {deleteMut.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
