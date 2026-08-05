import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Layers } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import { getLevels, adminCreateLevel, adminUpdateLevel, adminDeleteLevel, Level } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminLevels() {
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [editLevel,  setEditLevel]  = useState<Level | null>(null);
  const [deleteLevel, setDeleteLevel] = useState<Level | null>(null);
  const [name, setName] = useState("");

  const { data: levels = [], isLoading } = useQuery({ queryKey: ["levels"], queryFn: getLevels });

  const createMut = useMutation({
    mutationFn: adminCreateLevel,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["levels"] }); toast.success("Level created."); setCreateOpen(false); setName(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => adminUpdateLevel(id, name),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["levels"] }); toast.success("Level updated."); setEditLevel(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: adminDeleteLevel,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["levels"] }); toast.success("Level deleted."); setDeleteLevel(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  function openEdit(level: Level) { setEditLevel(level); setName(level.name); }
  function openCreate() { setName(""); setCreateOpen(true); }

  return (
    <AdminLayout title="Levels" subtitle="Manage Form 1–4 and other learning levels">
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{levels.length} level{levels.length !== 1 ? "s" : ""}</p>
          <Button size="sm" onClick={openCreate} className="gap-2">
            <Plus size={15} /> Create Level
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />)}
          </div>
        ) : levels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Layers size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">No levels yet</p>
            <p className="text-sm text-muted-foreground mb-4">Create your first level to get started.</p>
            <Button size="sm" onClick={openCreate} className="gap-2"><Plus size={15} /> Create Level</Button>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Created</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {levels.map((level, i) => (
                  <tr key={level.id} className={`${i < levels.length - 1 ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                          <Layers size={13} className="text-primary" />
                        </div>
                        <span className="font-medium text-foreground">{level.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {new Date(level.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(level)}>
                          <Pencil size={14} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteLevel(level)}>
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

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Create Level</DialogTitle>
            <DialogDescription>Add a new learning level (e.g. Form 1, Form 2).</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="create-name">Level Name</Label>
              <Input id="create-name" placeholder="e.g. Form 1" value={name} onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && name.trim() && createMut.mutate(name.trim())} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMut.mutate(name.trim())} disabled={!name.trim() || createMut.isPending}>
              {createMut.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editLevel} onOpenChange={() => setEditLevel(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Edit Level</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Level Name</Label>
              <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditLevel(null)}>Cancel</Button>
            <Button onClick={() => editLevel && updateMut.mutate({ id: editLevel.id, name: name.trim() })}
              disabled={!name.trim() || updateMut.isPending}>
              {updateMut.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteLevel} onOpenChange={() => setDeleteLevel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">Delete Level?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteLevel?.name}</strong> and all its subjects and lessons. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteLevel && deleteMut.mutate(deleteLevel.id)}>
              {deleteMut.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
