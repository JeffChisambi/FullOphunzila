import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, FileText, Video, BookOpen, Music, Layers, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  getLevels, getAdminCourses, getLessonsByCourse, adminCreateLesson,
  adminUpdateLesson, adminDeleteLesson, adminAddLessonContent, adminGetLessonContent,
  adminEliteBuild, SyllabusInput,
  ApiLesson, Level, ApiCourse, LessonContentMap,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import JoditEditor from "jodit-react";

export default function AdminLessons() {
  const qc = useQueryClient();
  const [selectedLevel,  setSelectedLevel]  = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [createOpen,     setCreateOpen]     = useState(false);
  const [editLesson,     setEditLesson]     = useState<ApiLesson | null>(null);
  const [deleteLesson,   setDeleteLesson]   = useState<ApiLesson | null>(null);
  const [contentLesson,  setContentLesson]  = useState<ApiLesson | null>(null);

  const [isBulk, setIsBulk] = useState(false);
  const [bulkTitles, setBulkTitles] = useState("");
  const [isBulkCreating, setIsBulkCreating] = useState(false);

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc,  setLessonDesc]  = useState("");
  const [lessonOrder, setLessonOrder] = useState("");

  const { data: levels  = [] } = useQuery({ queryKey: ["levels"], queryFn: getLevels });
  const { data: courses = [] } = useQuery({
    queryKey: ["admin-courses", selectedLevel],
    queryFn: () => getAdminCourses(selectedLevel !== "all" ? selectedLevel : undefined),
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ["lessons", selectedCourse],
    queryFn: () => getLessonsByCourse(selectedCourse),
    enabled: !!selectedCourse,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["lessons", selectedCourse] });

  const createMut = useMutation({
    mutationFn: ({ title, description, order }: { title: string; description: string; order?: number }) =>
      adminCreateLesson(selectedCourse, { title, description, order }),
    onSuccess: () => { invalidate(); toast.success("Lesson created."); setCreateOpen(false); resetForm(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, title, description, order }: { id: string; title: string; description: string; order?: number }) =>
      adminUpdateLesson(id, { title, description, order }),
    onSuccess: () => { invalidate(); toast.success("Lesson updated."); setEditLesson(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: adminDeleteLesson,
    onSuccess: () => { invalidate(); toast.success("Lesson deleted."); setDeleteLesson(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  function resetForm() { setLessonTitle(""); setLessonDesc(""); setLessonOrder(""); }

  function openEdit(lesson: ApiLesson) {
    setEditLesson(lesson);
    setLessonTitle(lesson.title);
    setLessonDesc(lesson.description ?? "");
    setLessonOrder(String(lesson.lesson_order));
  }

  function openCreate(bulk = false) { 
    resetForm(); 
    setIsBulk(bulk);
    setBulkTitles("");
    setCreateOpen(true); 
  }

  const handleBulkCreate = async () => {
    try {
      const parsed = JSON.parse(bulkTitles);
      if (!parsed.lessons || !Array.isArray(parsed.lessons)) {
        toast.error("Invalid JSON: 'lessons' array missing.");
        return;
      }
      setIsBulkCreating(true);
      let count = 0;
      for (const lesson of parsed.lessons) {
        // 1. Create the lesson
        const newLesson = await adminCreateLesson(selectedCourse, { title: lesson.title, description: lesson.description });
        
        // 2. Elite Build if it has topics
        if (lesson.topics && Array.isArray(lesson.topics)) {
          const syllabus: SyllabusInput = {
            course: selectedCourseName || "Subject",
            topics: lesson.topics
          };
          toast.loading(`Elite building ${lesson.title}...`, { id: "bulk-build" });
          await adminEliteBuild(newLesson.id, syllabus, ["first_principles", "feynman"]);
        }
        count++;
      }
      toast.dismiss("bulk-build");
      toast.success(`Successfully elite-built ${count} lessons.`);
      invalidate();
      setCreateOpen(false);
      setBulkTitles("");
    } catch (e: any) {
      toast.dismiss("bulk-build");
      toast.error(`Error: ${e.message}`);
      invalidate();
    } finally {
      setIsBulkCreating(false);
    }
  };

  const selectedCourseName = courses.find((c: ApiCourse) => c.id === selectedCourse)?.title;

  return (
    <AdminLayout title="Lessons" subtitle="Manage lesson content for each subject">
      <div className="p-4 lg:p-6 space-y-4">

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={selectedLevel} onValueChange={(v) => { setSelectedLevel(v); setSelectedCourse(""); }}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Filter by level…" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {levels.map((l: Level) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="flex-1"><SelectValue placeholder="Select a subject to view lessons…" /></SelectTrigger>
            <SelectContent>
              {courses.map((c: ApiCourse) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          {selectedCourse && (
            <div className="flex gap-2 shrink-0">
              <Button size="sm" onClick={() => openCreate(false)} className="gap-2">
                <Plus size={15} /> Add Lesson
              </Button>
              <Button size="sm" variant="outline" onClick={() => openCreate(true)} className="gap-2 bg-muted/50">
                <Sparkles size={15} className="text-violet-500" /> Bulk Elite Build
              </Button>
            </div>
          )}
        </div>

        {!selectedCourse ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">Select a subject</p>
            <p className="text-sm text-muted-foreground">Choose a subject above to view and manage its lessons.</p>
          </div>
        ) : lessonsLoading ? (
          <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />)}</div>
        ) : lessons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">No lessons yet</p>
            <p className="text-sm text-muted-foreground mb-4">Add the first lesson for <strong>{selectedCourseName}</strong>.</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => openCreate(false)} className="gap-2"><Plus size={15} /> Add Lesson</Button>
              <Button size="sm" variant="outline" onClick={() => openCreate(true)} className="gap-2"><Sparkles size={15} className="text-violet-500" /> Bulk Elite Build</Button>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-muted/50">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{selectedCourseName} — {lessons.length} lesson{lessons.length !== 1 ? "s" : ""}</p>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide w-12">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Title</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Created</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson: ApiLesson, i: number) => (
                  <tr key={lesson.id} className={`${i < lessons.length - 1 ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors`}>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{lesson.lesson_order}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{lesson.title}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{new Date(lesson.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button size="sm" variant="default" className="h-8 text-xs gap-1.5" asChild>
                          <Link to={`/admin/lessons/${lesson.id}/build`}>
                            <Layers size={12} /> Build
                          </Link>
                        </Button>
                        <Button size="sm" className="h-8 text-xs gap-1.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0" asChild>
                          <Link to={`/admin/lessons/${lesson.id}/elite-build`}>
                            <Sparkles size={12} /> Elite Build
                          </Link>
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => { setContentLesson(lesson); }}>
                          <Video size={12} /> Media
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(lesson)}>
                          <Pencil size={14} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteLesson(lesson)}>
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

      {/* Create Lesson */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Add Lesson</DialogTitle>
            <DialogDescription>Create a new lesson for <strong>{selectedCourseName}</strong>.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {isBulk ? (
              <div className="space-y-1.5">
                <Label>Bulk Elite Build JSON Array</Label>
                <Textarea 
                  placeholder={`{
  "lessons": [
    {
      "title": "Lesson 1: Introduction",
      "topics": [
        { "title": "Topic 1", "subtopics": ["Sub 1"] }
      ]
    }
  ]
}`} 
                  value={bulkTitles} 
                  onChange={(e) => setBulkTitles(e.target.value)} 
                  rows={10} 
                  className="font-mono text-xs"
                />
                <p className="text-[11px] text-muted-foreground mt-1">Provide a JSON object with a <code className="text-primary bg-primary/10 px-1 rounded">lessons</code> array. Each lesson will be created and fully Elite-Built automatically.</p>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label>Title</Label>
                  <Input placeholder="e.g. Introduction to Cells" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
                  <Textarea placeholder="Brief overview…" value={lessonDesc} onChange={(e) => setLessonDesc(e.target.value)} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>Order <span className="text-muted-foreground">(optional, auto-assigned)</span></Label>
                  <Input type="number" placeholder="e.g. 1" value={lessonOrder} onChange={(e) => setLessonOrder(e.target.value)} />
                </div>
              </>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={isBulkCreating || createMut.isPending}>Cancel</Button>
            <div className="flex gap-2">
              {isBulk ? (
                <Button onClick={handleBulkCreate} disabled={!bulkTitles.trim() || isBulkCreating} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0 gap-1.5">
                  {isBulkCreating ? <Sparkles size={14} className="animate-pulse" /> : <Sparkles size={14} />}
                  {isBulkCreating ? "Generating..." : "Generate Bulk Lessons"}
                </Button>
              ) : (
                <>
                  <Button onClick={() => createMut.mutate({ title: lessonTitle.trim(), description: lessonDesc.trim(), order: lessonOrder ? parseInt(lessonOrder) : undefined })}
                    disabled={!lessonTitle.trim() || createMut.isPending}>
                    {createMut.isPending ? "Creating…" : "Create"}
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0 gap-1.5"
                    disabled={!lessonTitle.trim() || createMut.isPending}
                    onClick={() => {
                      createMut.mutate(
                        { title: lessonTitle.trim(), description: lessonDesc.trim(), order: lessonOrder ? parseInt(lessonOrder) : undefined },
                        { onSuccess: (data) => window.location.href = `/admin/lessons/${data.id}/elite-build` }
                      )
                    }}
                  >
                    <Sparkles size={14} /> Create & Elite Build
                  </Button>
                </>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Lesson */}
      <Dialog open={!!editLesson} onOpenChange={() => setEditLesson(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="font-heading">Edit Lesson</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Title</Label><Input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Description</Label><Textarea rows={2} value={lessonDesc} onChange={(e) => setLessonDesc(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Order</Label><Input type="number" value={lessonOrder} onChange={(e) => setLessonOrder(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditLesson(null)}>Cancel</Button>
            <Button onClick={() => editLesson && updateMut.mutate({ id: editLesson.id, title: lessonTitle.trim(), description: lessonDesc.trim(), order: lessonOrder ? parseInt(lessonOrder) : undefined })}
              disabled={!lessonTitle.trim() || updateMut.isPending}>
              {updateMut.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Content Editor */}
      {contentLesson && (
        <LessonContentDialog lesson={contentLesson} onClose={() => setContentLesson(null)} />
      )}

      {/* Delete */}
      <AlertDialog open={!!deleteLesson} onOpenChange={() => setDeleteLesson(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">Delete Lesson?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete <strong>{deleteLesson?.title}</strong>. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteLesson && deleteMut.mutate(deleteLesson.id)}>
              {deleteMut.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

function LessonContentDialog({ lesson, onClose }: { lesson: ApiLesson; onClose: () => void }) {
  const { data: content, isLoading } = useQuery<LessonContentMap>({
    queryKey: ["lesson-content", lesson.id],
    queryFn: () => adminGetLessonContent(lesson.id),
  });

  const [videoUrl,  setVideoUrl]  = useState("");
  const [audioUrl,  setAudioUrl]  = useState("");
  const [readingText, setReadingText] = useState("");
  const [saving, setSaving] = useState(false);

  const config = useMemo(() => ({
    readonly: false,
    placeholder: "Reading content...",
    height: 350,
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: "insert_as_html",
    buttons: "bold,italic,underline,strikethrough,|,ul,ol,|,font,fontsize,brush,|,table,link,align,undo,redo,|,fullsize,dots",
    colorPickerDefaultTab: 'color',
    enter: "div",
  }), []);

  const handleSave = async (type: "video" | "reading" | "audio") => {
    setSaving(true);
    try {
      const payload =
        type === "video"   ? { type, contentUrl: videoUrl.trim() } :
        type === "audio"   ? { type, contentUrl: audioUrl.trim() } :
                             { type, textContent: readingText.trim() };
      await adminAddLessonContent(lesson.id, payload);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} content saved.`);
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">Lesson Content</DialogTitle>
          <DialogDescription>{lesson.title}</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <Tabs defaultValue="video" className="mt-2">
            <TabsList className="w-full">
              <TabsTrigger value="video" className="flex-1 gap-1.5"><Video size={13} /> Video</TabsTrigger>
              <TabsTrigger value="reading" className="flex-1 gap-1.5"><BookOpen size={13} /> Reading</TabsTrigger>
              <TabsTrigger value="audio" className="flex-1 gap-1.5"><Music size={13} /> Audio</TabsTrigger>
            </TabsList>
            <TabsContent value="video" className="space-y-3 mt-4">
              {content?.video && <p className="text-xs text-muted-foreground bg-muted rounded-lg p-2 truncate">Current: {content.video.content_url}</p>}
              <Input placeholder="YouTube or video URL" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
              <Button size="sm" onClick={() => handleSave("video")} disabled={!videoUrl.trim() || saving}>{saving ? "Saving…" : "Save Video"}</Button>
            </TabsContent>
            <TabsContent value="reading" className="space-y-3 mt-4">
              {content?.reading && <p className="text-xs text-muted-foreground">Current reading content is set ({content.reading.text_content?.length ?? 0} chars).</p>}
              <div className="prose-sm max-w-none border border-input rounded-md overflow-hidden bg-white dark:bg-zinc-950">
                <JoditEditor
                  value={content?.reading?.text_content ?? ""}
                  config={config}
                  onBlur={setReadingText}
                />
              </div>
              <Button size="sm" onClick={() => handleSave("reading")} disabled={saving}>
                {saving ? "Saving…" : "Save Reading"}
              </Button>
            </TabsContent>
            <TabsContent value="audio" className="space-y-3 mt-4">
              {content?.audio && <p className="text-xs text-muted-foreground bg-muted rounded-lg p-2 truncate">Current: {content.audio.content_url}</p>}
              <Input placeholder="Audio file URL" value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} />
              <Button size="sm" onClick={() => handleSave("audio")} disabled={!audioUrl.trim() || saving}>{saving ? "Saving…" : "Save Audio"}</Button>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
