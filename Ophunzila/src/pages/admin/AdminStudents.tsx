import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, Search, BookOpen, TrendingUp } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getAdminStudents, getAdminStudentById, AdminStudent } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { deleteAdminUser, restoreAdminUser } from "@/lib/api";

function StudentDetailModal({ student, onClose }: { student: AdminStudent; onClose: () => void }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-student", student.id],
    queryFn: () => getAdminStudentById(student.id),
  });

  const queryClient = useQueryClient();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");

  const deleteMutation = useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
      onClose();
    },
  });

  const restoreMutation = useMutation({
    mutationFn: restoreAdminUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
      onClose();
    },
  });

  const handleDelete = () => {
    if (confirmEmail === student.email) {
      deleteMutation.mutate(student.id);
    }
  };

  const handleRestore = () => {
    restoreMutation.mutate(student.id);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">{student.name}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : data ? (
          <div className="space-y-5 py-2">
            {/* Basic info */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Email",    value: data.student.email },
                { label: "Level",    value: data.student.enrolled_level ?? "Not enrolled" },
                { label: "Joined",   value: new Date(data.student.created_at).toLocaleDateString() },
                { label: "Verified", value: data.student.is_verified ? "Yes" : "No" },
              ].map((item) => (
                <div key={item.label} className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground truncate">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total Attempts", value: data.attempts.total ?? 0,      icon: TrendingUp },
                { label: "Passed",         value: data.attempts.passed ?? 0,     icon: BookOpen },
                { label: "Avg Score",      value: `${data.attempts.avg_score ?? 0}%`, icon: TrendingUp },
              ].map((s) => (
                <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
                  <p className="text-lg font-heading font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Enrolled subjects */}
            {data.courses.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Enrolled Subjects</p>
                <div className="space-y-1.5">
                  {data.courses.map((c) => (
                    <div key={c.id} className="flex items-center gap-2 text-sm px-3 py-2 bg-muted/40 rounded-lg">
                      <BookOpen size={13} className="text-muted-foreground shrink-0" />
                      <span className="flex-1 text-foreground">{c.title}</span>
                      <span className="text-xs text-muted-foreground">{c.level_name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4 mt-4 border-t border-border flex justify-end">
              {student.deleted_at ? (
                <Button 
                  variant="outline" 
                  className="border-primary text-primary hover:bg-primary/10"
                  onClick={handleRestore}
                  disabled={restoreMutation.isPending}
                >
                  {restoreMutation.isPending ? "Restoring..." : "Restore Student"}
                </Button>
              ) : (
                <Button variant="destructive" onClick={() => setShowConfirmDelete(true)}>
                  Delete Student
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>

      {/* Delete Confirmation Modal */}
      <Dialog open={showConfirmDelete} onOpenChange={setShowConfirmDelete}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive font-heading">Delete Student</DialogTitle>
            <DialogDescription>
              You are about to delete <strong>{student.name}</strong>. They will lose access immediately. You have 30 days to restore their account before permanent deletion.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">To confirm, type the student's email:</label>
              <div className="bg-muted p-2 rounded text-sm font-mono">{student.email}</div>
              <Input 
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                placeholder="Type email here..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDelete(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={confirmEmail !== student.email || deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}

export default function AdminStudents() {
  const [search,         setSearch]         = useState("");
  const [viewMode,       setViewMode]       = useState<"active" | "deleted">("active");
  const [selectedStudent, setSelectedStudent] = useState<AdminStudent | null>(null);

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["admin-students", viewMode],
    queryFn: () => getAdminStudents(viewMode === "deleted" ? "deleted" : undefined),
  });

  const filtered = students.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Students" subtitle="View and manage student accounts">
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name or email…" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          
          <div className="bg-muted p-1 rounded-lg flex items-center shrink-0">
            <button
              onClick={() => setViewMode("active")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                viewMode === "active" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setViewMode("deleted")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                viewMode === "deleted" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Deleted
            </button>
          </div>

          <p className="text-sm text-muted-foreground hidden sm:block">{filtered.length} student{filtered.length !== 1 ? "s" : ""}</p>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Users size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">{search ? "No matching students" : "No students yet"}</p>
            <p className="text-sm text-muted-foreground">Students will appear here once they register.</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Student</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">Level</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Subjects</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden lg:table-cell">Joined</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">
                    {viewMode === "deleted" ? "Deleted At" : "Status"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student, i) => (
                  <tr
                    key={student.id}
                    className={`${i < filtered.length - 1 ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors cursor-pointer`}
                    onClick={() => setSelectedStudent(student)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">{student.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{student.name}</p>
                          <p className="text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{student.enrolled_level ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{student.selected_courses}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{new Date(student.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {viewMode === "deleted" ? (
                        <span className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full whitespace-nowrap">
                          {student.deleted_at ? new Date(student.deleted_at).toLocaleDateString() : "Deleted"}
                        </span>
                      ) : (
                        <Badge variant={student.is_verified ? "default" : "secondary"}
                          className={student.is_verified ? "bg-primary/15 text-primary border-primary/30" : ""}>
                          {student.is_verified ? "Verified" : "Unverified"}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedStudent && (
        <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
      )}
    </AdminLayout>
  );
}
