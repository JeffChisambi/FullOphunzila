import { useState, useRef, useCallback, useMemo, type ChangeEvent } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Trash2, ChevronDown, ChevronRight, Save, ArrowLeft,
  Loader2, Image as ImageIcon, X, GripVertical, FileText,
  Sparkles, RotateCcw, Wand2, CheckCheck, Eye, EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import JoditEditor from "jodit-react";
import {
  getLessonById,
  getLessonStructure,
  createTopic, updateTopic, deleteTopic,
  createSubtopic, updateSubtopic, deleteSubtopic,
  createExplanation, updateExplanation, deleteExplanation,
  adminRefineBlock,
  type ApiTopicWithSubtopics,
  type ApiSubtopicWithExplanations,
  type ApiExplanationBlock,
  type ExplanationImage,
} from "@/lib/api";


/* ════════════════════════════════════
   Explanation Block Editor
════════════════════════════════════ */
function ExplanationBlockEditor({
  block,
  onSave,
  onDelete,
  saving,
  lessonId,
  topicTitle,
  subtopicTitle,
}: {
  block:          ApiExplanationBlock;
  onSave:         (id: string, text: string, images: ExplanationImage[]) => void;
  onDelete:       (id: string) => void;
  saving:         boolean;
  lessonId:       string;
  topicTitle:     string;
  subtopicTitle:  string;
}) {
  // ── AI panel state ──
  const [aiOpen,       setAiOpen]       = useState(false);
  const [aiMode,       setAiMode]       = useState<"regenerate" | "refine">("regenerate");
  const [instruction,  setInstruction]  = useState("");
  const [aiLoading,    setAiLoading]    = useState(false);
  const [aiPreview,    setAiPreview]    = useState<string | null>(null);
  const [showPreview,  setShowPreview]  = useState(true);
  const TECHNIQUES = ["first_principles", "feynman"];

  const handleAiGenerate = async () => {
    if (!lessonId || !subtopicTitle) return;
    setAiLoading(true);
    setAiPreview(null);
    try {
      const res = await adminRefineBlock(lessonId, {
        course:        "",
        topicTitle,
        subtopicTitle,
        existingHtml:  aiMode === "refine" ? text : "",
        instruction:   aiMode === "refine" ? instruction : "",
        techniques:    TECHNIQUES,
      });
      setAiPreview(res.html);
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setAiLoading(false);
    }
  };

  const acceptAiPreview = () => {
    if (!aiPreview) return;
    setText(aiPreview);
    setAiPreview(null);
    setAiOpen(false);
    setInstruction("");
    toast.success("AI content applied — remember to save the block.");
  };
  const [text,   setText]   = useState(block.text_content);
  const [images, setImages] = useState<ExplanationImage[]>(
    Array.isArray(block.images) ? block.images : []
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const config = useMemo(() => ({
    readonly: false,
    placeholder: "Write explanation content here...",
    height: 400,
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: "insert_as_html",
    buttons: "bold,italic,underline,strikethrough,|,ul,ol,|,font,fontsize,brush,|,table,link,align,undo,redo,|,fullsize,dots",
    colorPickerDefaultTab: 'color',
    enter: "div",
  }), []);

  const addImage = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) { toast.error("Image must be under 2 MB."); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImages(prev => [...prev, { url: ev.target?.result as string, type: "2D" }]);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  const updateImageType = (i: number, type: ExplanationImage["type"]) => {
    setImages(prev => prev.map((img, idx) => idx === i ? { ...img, type } : img));
  };

  const removeImage = (i: number) => setImages(prev => prev.filter((_, idx) => idx !== i));

  const isDirty = text !== block.text_content || JSON.stringify(images) !== JSON.stringify(block.images);

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 border-b border-border">
        <GripVertical className="w-4 h-4 text-muted-foreground/50" />
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex-1">
          Explanation Block
        </span>
        {/* AI assist toggle */}
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-7 text-xs gap-1.5 transition-colors",
            aiOpen
              ? "bg-violet-500/10 text-violet-400 hover:bg-violet-500/20"
              : "text-muted-foreground hover:text-violet-400"
          )}
          onClick={() => { setAiOpen(o => !o); setAiPreview(null); }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Assist
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(block.id)}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* ── AI Assist panel ── */}
      {aiOpen && (
        <div className="border-b border-violet-500/20 bg-gradient-to-b from-violet-950/20 to-transparent p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold text-violet-400 uppercase tracking-wide">AI Assist</span>
            <span className="text-[10px] text-muted-foreground ml-auto">{subtopicTitle}</span>
          </div>

          {/* Mode selector */}
          <div className="flex gap-2">
            <button
              onClick={() => { setAiMode("regenerate"); setAiPreview(null); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border transition-colors",
                aiMode === "regenerate"
                  ? "bg-violet-500/20 border-violet-500/40 text-violet-300"
                  : "border-border text-muted-foreground hover:border-violet-500/30"
              )}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Regenerate
            </button>
            <button
              onClick={() => { setAiMode("refine"); setAiPreview(null); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border transition-colors",
                aiMode === "refine"
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : "border-border text-muted-foreground hover:border-amber-500/30"
              )}
            >
              <Wand2 className="w-3.5 h-3.5" /> Refine
            </button>
          </div>

          {aiMode === "regenerate" && (
            <p className="text-xs text-muted-foreground">
              Discard existing content and generate a fresh, high-quality explanation using First Principles + Feynman techniques.
            </p>
          )}

          {aiMode === "refine" && (
            <div className="space-y-2">
              <Label className="text-xs text-amber-400">Refinement instruction</Label>
              <Textarea
                placeholder="e.g. Add more real-world examples. Simplify the language. Add a worked example."
                value={instruction}
                onChange={e => setInstruction(e.target.value)}
                rows={2}
                className="text-xs resize-none border-amber-500/20 focus:border-amber-500/50"
              />
            </div>
          )}

          <Button
            size="sm"
            disabled={aiLoading || (aiMode === "refine" && !instruction.trim())}
            onClick={handleAiGenerate}
            className={cn(
              "gap-1.5 w-full",
              aiMode === "regenerate"
                ? "bg-violet-600 hover:bg-violet-700 text-white"
                : "bg-amber-600 hover:bg-amber-700 text-white"
            )}
          >
            {aiLoading
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating…</>
              : aiMode === "regenerate"
                ? <><RotateCcw className="w-3.5 h-3.5" /> Regenerate Content</>
                : <><Wand2 className="w-3.5 h-3.5" /> Refine Content</>}
          </Button>

          {/* Preview pane */}
          {aiPreview && (
            <div className="rounded-xl border border-violet-500/20 overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-violet-950/30 border-b border-violet-500/20">
                <span className="text-xs font-semibold text-violet-400 flex-1">AI Preview</span>
                <button
                  onClick={() => setShowPreview(v => !v)}
                  className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  {showPreview ? "Hide" : "Show"}
                </button>
              </div>
              {showPreview && (
                <div
                  className="p-3 prose prose-sm max-w-none dark:prose-invert text-xs max-h-48 overflow-y-auto bg-card"
                  dangerouslySetInnerHTML={{ __html: aiPreview }}
                />
              )}
              <div className="flex gap-2 px-3 py-2 bg-muted/30 border-t border-border">
                <Button
                  size="sm"
                  className="gap-1.5 flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={acceptAiPreview}
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Accept & Replace
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5"
                  onClick={() => setAiPreview(null)}
                >
                  <X className="w-3.5 h-3.5" /> Discard
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-4 space-y-4">
        {/* Text content */}
        <div className="space-y-1.5">
          <Label className="text-xs">Content Text</Label>
          <div className="prose-sm max-w-none border border-input rounded-md overflow-hidden bg-white dark:bg-zinc-950">
            <JoditEditor
              value={text}
              config={config}
              onBlur={newContent => setText(newContent)}
            />
          </div>
        </div>

        {/* Images */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Images</Label>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs gap-1.5"
              onClick={() => fileRef.current?.click()}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Add Image
            </Button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={addImage} />
          </div>

          {images.length > 0 && (
            <div className="space-y-2">
              {images.map((img, i) => (
                <div key={i} className="flex items-start gap-2 p-2 bg-muted/30 rounded-lg border border-border">
                  <img src={img.url} alt="preview" className="w-20 h-16 object-cover rounded-md shrink-0 bg-background" />
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <Select value={img.type} onValueChange={v => updateImageType(i, v as ExplanationImage["type"])}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2D">2D — Diagram / Illustration</SelectItem>
                        <SelectItem value="REAL">Real — Photograph</SelectItem>
                        <SelectItem value="3D">3D — Simulation / Render</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {img.type === "2D" && "Clean diagram style"}
                      {img.type === "REAL" && "Photographic display"}
                      {img.type === "3D" && "Highlighted with glow effect"}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:bg-destructive/10 shrink-0"
                    onClick={() => removeImage(i)}
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <Button
            size="sm"
            disabled={!isDirty || saving}
            onClick={() => onSave(block.id, text, images)}
            className="gap-1.5"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {isDirty ? "Save Block" : "Saved"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════
   Right Panel — Subtopic Editor
════════════════════════════════════ */
function SubtopicEditor({
  subtopic,
  onClose,
  lessonId,
  topicTitle,
}: {
  subtopic:   ApiSubtopicWithExplanations;
  onClose:    () => void;
  lessonId:   string;
  topicTitle: string;
}) {
  const qc = useQueryClient();
  const [saving, setSaving] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["lesson-structure"] });

  const addBlock = async () => {
    try {
      await createExplanation(subtopic.id, "", []);
      invalidate();
      toast.success("Explanation block added.");
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };

  const saveBlock = async (id: string, textContent: string, images: ExplanationImage[]) => {
    setSaving(id);
    try {
      await updateExplanation(id, { textContent, images });
      invalidate();
      toast.success("Block saved.");
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteExplanation(deleteTarget);
      invalidate();
      toast.success("Block deleted.");
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-card shrink-0">
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 lg:hidden">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground font-medium">Editing subtopic</p>
          <h3 className="font-bold text-foreground truncate">{subtopic.title}</h3>
        </div>
        <Button size="sm" onClick={addBlock} className="gap-1.5 shrink-0">
          <Plus className="w-3.5 h-3.5" /> Add Block
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {subtopic.explanations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="font-semibold text-foreground">No explanation blocks yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Add your first block to start building content for this subtopic.
            </p>
            <Button size="sm" onClick={addBlock} className="gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add First Block
            </Button>
          </div>
        ) : (
          subtopic.explanations.map(block => (
            <ExplanationBlockEditor
              key={block.id}
              block={block}
              onSave={saveBlock}
              onDelete={id => setDeleteTarget(id)}
              saving={saving === block.id}
              lessonId={lessonId}
              topicTitle={topicTitle}
              subtopicTitle={subtopic.title}
            />
          ))
        )}


      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Block?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this explanation block and any images in it.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ════════════════════════════════════
   Left Panel — Structure Tree
════════════════════════════════════ */
function StructureTree({
  lessonId,
  structure,
  selectedSubtopicId,
  onSelect,
}: {
  lessonId:           string;
  structure:          ApiTopicWithSubtopics[];
  selectedSubtopicId: string | null;
  onSelect:           (s: ApiSubtopicWithExplanations) => void;
}) {
  const qc = useQueryClient();
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(
    () => new Set(structure.map(t => t.id))
  );
  const [newTopicTitle,     setNewTopicTitle]     = useState("");
  const [addingTopic,       setAddingTopic]       = useState(false);
  const [editTopicId,       setEditTopicId]       = useState<string | null>(null);
  const [editTopicTitle,    setEditTopicTitle]    = useState("");
  const [editSubtopicId,    setEditSubtopicId]    = useState<string | null>(null);
  const [editSubtopicTitle, setEditSubtopicTitle] = useState("");
  const [newSubtopic,       setNewSubtopic]       = useState<{ topicId: string; title: string } | null>(null);
  const [deleteDialog,      setDeleteDialog]      = useState<{ type: "topic" | "subtopic"; id: string; name: string } | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["lesson-structure"] });

  const toggleTopic = (id: string) => {
    setExpandedTopics(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleAddTopic = async () => {
    if (!newTopicTitle.trim()) return;
    try {
      const t = await createTopic(lessonId, newTopicTitle.trim());
      setExpandedTopics(prev => new Set([...prev, t.id]));
      setNewTopicTitle("");
      setAddingTopic(false);
      invalidate();
      toast.success("Topic added.");
    } catch (e: unknown) { toast.error((e as Error).message); }
  };

  const handleSaveTopic = async (id: string) => {
    if (!editTopicTitle.trim()) return;
    try {
      await updateTopic(id, { title: editTopicTitle.trim() });
      setEditTopicId(null);
      invalidate();
    } catch (e: unknown) { toast.error((e as Error).message); }
  };

  const handleAddSubtopic = async () => {
    if (!newSubtopic || !newSubtopic.title.trim()) return;
    try {
      await createSubtopic(newSubtopic.topicId, newSubtopic.title.trim());
      setNewSubtopic(null);
      invalidate();
      toast.success("Subtopic added.");
    } catch (e: unknown) { toast.error((e as Error).message); }
  };

  const handleSaveSubtopic = async (id: string) => {
    if (!editSubtopicTitle.trim()) return;
    try {
      await updateSubtopic(id, { title: editSubtopicTitle.trim() });
      setEditSubtopicId(null);
      invalidate();
    } catch (e: unknown) { toast.error((e as Error).message); }
  };

  const handleDelete = async () => {
    if (!deleteDialog) return;
    try {
      if (deleteDialog.type === "topic") await deleteTopic(deleteDialog.id);
      else await deleteSubtopic(deleteDialog.id);
      setDeleteDialog(null);
      invalidate();
      toast.success(`${deleteDialog.type === "topic" ? "Topic" : "Subtopic"} deleted.`);
    } catch (e: unknown) { toast.error((e as Error).message); }
  };

  return (
    <div className="h-full flex flex-col border-r border-border bg-card">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border shrink-0">
        <h2 className="font-bold text-sm text-foreground">Lesson Structure</h2>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1"
          onClick={() => setAddingTopic(true)}
        >
          <Plus className="w-3.5 h-3.5" /> Topic
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {structure.length === 0 && !addingTopic && (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">No topics yet.</p>
            <Button size="sm" variant="ghost" className="mt-2 text-xs" onClick={() => setAddingTopic(true)}>
              Add first topic
            </Button>
          </div>
        )}

        {/* Add topic input */}
        {addingTopic && (
          <div className="px-3 py-2 border-b border-border bg-muted/30 space-y-2">
            <Input
              autoFocus
              placeholder="Topic title…"
              value={newTopicTitle}
              onChange={e => setNewTopicTitle(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleAddTopic(); if (e.key === "Escape") { setAddingTopic(false); setNewTopicTitle(""); } }}
              className="h-8 text-sm"
            />
            <div className="flex gap-1.5">
              <Button size="sm" className="h-7 text-xs flex-1" onClick={handleAddTopic} disabled={!newTopicTitle.trim()}>Add</Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => { setAddingTopic(false); setNewTopicTitle(""); }}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Topics list */}
        {structure.map(topic => (
          <div key={topic.id}>
            {/* Topic row */}
            <div className="flex items-center gap-1 px-2 py-1 group hover:bg-muted/40 transition-colors">
              <button
                onClick={() => toggleTopic(topic.id)}
                className="p-0.5 rounded hover:bg-muted transition-colors"
              >
                {expandedTopics.has(topic.id)
                  ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                }
              </button>

              {editTopicId === topic.id ? (
                <Input
                  autoFocus
                  value={editTopicTitle}
                  onChange={e => setEditTopicTitle(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") handleSaveTopic(topic.id); if (e.key === "Escape") setEditTopicId(null); }}
                  onBlur={() => handleSaveTopic(topic.id)}
                  className="h-7 text-xs flex-1"
                />
              ) : (
                <span
                  className="flex-1 text-sm font-semibold text-foreground truncate cursor-pointer"
                  onDoubleClick={() => { setEditTopicId(topic.id); setEditTopicTitle(topic.title); }}
                  title="Double-click to rename"
                >
                  {topic.title}
                </span>
              )}

              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setNewSubtopic({ topicId: topic.id, title: "" })}
                  className="p-1 rounded hover:bg-primary/10 hover:text-primary"
                  title="Add subtopic"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setDeleteDialog({ type: "topic", id: topic.id, name: topic.title })}
                  className="p-1 rounded hover:bg-destructive/10 hover:text-destructive"
                  title="Delete topic"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Subtopics */}
            {expandedTopics.has(topic.id) && (
              <div className="ml-5 border-l-2 border-border pl-2 mb-1">
                {topic.subtopics.map(sub => (
                  <div key={sub.id} className="group">
                    <div
                      onClick={() => onSelect(sub)}
                      className={cn(
                        "flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors",
                        selectedSubtopicId === sub.id
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {editSubtopicId === sub.id ? (
                        <Input
                          autoFocus
                          value={editSubtopicTitle}
                          onChange={e => setEditSubtopicTitle(e.target.value)}
                          onClick={e => e.stopPropagation()}
                          onKeyDown={e => { if (e.key === "Enter") handleSaveSubtopic(sub.id); if (e.key === "Escape") setEditSubtopicId(null); }}
                          onBlur={() => handleSaveSubtopic(sub.id)}
                          className="h-6 text-xs flex-1"
                        />
                      ) : (
                        <span
                          className="flex-1 text-xs font-medium truncate"
                          onDoubleClick={e => { e.stopPropagation(); setEditSubtopicId(sub.id); setEditSubtopicTitle(sub.title); }}
                        >
                          {sub.title}
                        </span>
                      )}
                      <span className="text-[10px] opacity-60 shrink-0">{sub.explanations.length}</span>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={e => { e.stopPropagation(); setDeleteDialog({ type: "subtopic", id: sub.id, name: sub.title }); }}
                          className="p-0.5 rounded hover:text-destructive"
                          title="Delete subtopic"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add subtopic inline */}
                {newSubtopic?.topicId === topic.id ? (
                  <div className="px-2 py-1.5 space-y-1.5">
                    <Input
                      autoFocus
                      placeholder="Subtopic title…"
                      value={newSubtopic.title}
                      onChange={e => setNewSubtopic({ ...newSubtopic, title: e.target.value })}
                      onKeyDown={e => { if (e.key === "Enter") handleAddSubtopic(); if (e.key === "Escape") setNewSubtopic(null); }}
                      className="h-7 text-xs"
                    />
                    <div className="flex gap-1">
                      <Button size="sm" className="h-6 text-[10px] flex-1" onClick={handleAddSubtopic} disabled={!newSubtopic.title.trim()}>Add</Button>
                      <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => setNewSubtopic(null)}>×</Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setNewSubtopic({ topicId: topic.id, title: "" })}
                    className="flex items-center gap-1.5 px-2 py-1.5 w-full text-xs text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/40"
                  >
                    <Plus className="w-3 h-3" /> Add subtopic
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <AlertDialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteDialog?.type === "topic" ? "Topic" : "Subtopic"}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteDialog?.name}</strong> and all its nested content. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ════════════════════════════════════
   Main Page
════════════════════════════════════ */
export default function AdminLessonBuilder() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const qc = useQueryClient();

  const [selectedSubtopic, setSelectedSubtopic] = useState<ApiSubtopicWithExplanations | null>(null);

  const { data: lessonDetail, isLoading: lessonLoading } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn:  () => getLessonById(lessonId!),
    enabled:  !!lessonId,
  });

  const { data: structure = [], isLoading: structureLoading } = useQuery({
    queryKey: ["lesson-structure", lessonId],
    queryFn:  () => getLessonStructure(lessonId!),
    enabled:  !!lessonId,
  });

  const lesson = lessonDetail?.lesson;

  if (lessonLoading || structureLoading) {
    return (
      <AdminLayout title="Lesson Builder" subtitle="Loading…">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const syncedSubtopic = selectedSubtopic
    ? structure
        .flatMap(t => t.subtopics)
        .find(s => s.id === selectedSubtopic.id) ?? null
    : null;

  return (
    <AdminLayout
      title={lesson?.title ?? "Lesson Builder"}
      subtitle="Build structured content: Topics → Subtopics → Explanations"
      headerRight={
        <Link 
          to={`/admin/lessons/${lessonId}/elite-build`}
          className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md shadow-violet-500/20 transition-all ml-auto shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Elite Build with AI</span><span className="sm:hidden">Elite AI</span>
        </Link>
      }
    >
      {/* Back link */}
      <div className="px-4 pt-3 pb-0">
        <Link
          to="/admin/lessons"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Lessons
        </Link>
      </div>

      {/* Builder layout */}
      <div className="flex h-[calc(100vh-11rem)] mt-3 mx-4 mb-4 rounded-2xl border border-border overflow-hidden shadow-sm">
        {/* Left: tree */}
        <div className={cn(
          "w-72 shrink-0 transition-all",
          syncedSubtopic ? "hidden lg:flex lg:flex-col" : "flex flex-col w-full lg:w-72"
        )}>
          <StructureTree
            lessonId={lessonId!}
            structure={structure}
            selectedSubtopicId={syncedSubtopic?.id ?? null}
            onSelect={s => setSelectedSubtopic(s)}
          />
        </div>

        {/* Right: editor */}
        <div className={cn(
          "flex-1 bg-muted/20 overflow-hidden",
          syncedSubtopic ? "flex flex-col" : "hidden lg:flex"
        )}>
          {syncedSubtopic ? (
            <SubtopicEditor
              key={syncedSubtopic.id}
              subtopic={syncedSubtopic}
              onClose={() => setSelectedSubtopic(null)}
              lessonId={lessonId!}
              topicTitle={
                structure.find(t => t.subtopics.some(s => s.id === syncedSubtopic.id))?.title ?? ""
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-bold text-lg text-foreground mb-2">Select a subtopic</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Click on a subtopic in the tree on the left to open its explanation block editor.
              </p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
