import { useState, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Sparkles, Upload, FileJson, ArrowLeft, CheckCircle2,
  Loader2, Eye, ChevronDown, ChevronRight, BookOpen,
  Brain, Zap, X, Play, RotateCcw, Layers,
} from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getLessonById, adminEliteBuild, adminEliteBuildPreview,
  type SyllabusInput, type SyllabusTopic, type ApiTopicWithSubtopics,
} from "@/lib/api";

/* ── Technique badge ── */
const TECHNIQUES = [
  { id: "first_principles", label: "First Principles", icon: Brain, color: "from-violet-500 to-purple-600", desc: "Strip every concept to its foundational truths before building up" },
  { id: "feynman",          label: "Feynman Teach-Back", icon: Zap,   color: "from-amber-500 to-orange-500", desc: "Student teaches a virtual peer for deep understanding" },
];

/* ── Sample JSON shown in the upload panel ── */
const SAMPLE_JSON: SyllabusInput = {
  course: "Biology",
  topics: [
    { title: "Cell Structure", subtopics: ["Cell membrane", "The nucleus", "Cytoplasm and organelles"] },
    { title: "Cell Division",  subtopics: ["Mitosis", "Meiosis", "Differences between mitosis and meiosis"] },
  ],
};

/* ══════════════════════════════════════════
   Step indicator
══════════════════════════════════════════ */
function StepBadge({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className={cn("flex items-center gap-2 text-sm font-medium transition-all", done ? "text-emerald-500" : active ? "text-white" : "text-muted-foreground/50")}>
      <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all",
        done  ? "bg-emerald-500 border-emerald-500 text-white" :
        active ? "bg-primary border-primary text-white animate-pulse" :
                 "border-border text-muted-foreground")}>
        {done ? <CheckCircle2 className="w-4 h-4" /> : n}
      </div>
      {label}
    </div>
  );
}

/* ══════════════════════════════════════════
   Upload Zone
══════════════════════════════════════════ */
function UploadZone({ onParsed }: { onParsed: (s: SyllabusInput) => void }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const parse = (text: string) => {
    try {
      const json = JSON.parse(text) as SyllabusInput;
      if (!json.topics || !Array.isArray(json.topics)) throw new Error("Missing 'topics' array.");
      setError(null);
      onParsed(json);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".json")) { setError("File must be a .json file."); return; }
    const reader = new FileReader();
    reader.onload = (ev) => parse(ev.target?.result as string);
    reader.readAsText(file);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all",
          dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
      >
        <input ref={inputRef} type="file" accept=".json" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-4">
          <FileJson className="w-8 h-8 text-primary" />
        </div>
        <p className="font-bold text-foreground mb-1">Drop your syllabus JSON here</p>
        <p className="text-sm text-muted-foreground">or click to browse — .json files only</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          <X className="w-4 h-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}

      <div className="p-4 rounded-xl bg-muted/40 border border-border">
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Expected JSON format</p>
        <pre className="text-xs text-foreground/80 overflow-auto max-h-40 leading-relaxed">{JSON.stringify(SAMPLE_JSON, null, 2)}</pre>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Syllabus Preview Tree
══════════════════════════════════════════ */
function SyllabusTree({ syllabus }: { syllabus: SyllabusInput }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set([0]));
  const toggle = (i: number) => setExpanded(prev => {
    const s = new Set(prev);
    s.has(i) ? s.delete(i) : s.add(i);
    return s;
  });
  const total = syllabus.topics.reduce((a, t) => a + t.subtopics.length, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-foreground">
          {syllabus.course} — {syllabus.topics.length} topic{syllabus.topics.length !== 1 ? "s" : ""}, {total} subtopics
        </p>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{total} blocks to generate</span>
      </div>
      <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
        {syllabus.topics.map((t, i) => (
          <div key={i}>
            <button onClick={() => toggle(i)} className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-muted/30 transition-colors">
              {expanded.has(i) ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              <span className="font-semibold text-sm text-foreground flex-1">{t.title}</span>
              <span className="text-xs text-muted-foreground">{t.subtopics.length} subtopics</span>
            </button>
            {expanded.has(i) && (
              <div className="bg-muted/20 pl-10 pr-4 pb-2 space-y-1">
                {t.subtopics.map((s, j) => (
                  <div key={j} className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/40 shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Generation Progress
══════════════════════════════════════════ */
function GenerationLog({ logs }: { logs: string[] }) {
  return (
    <div className="rounded-xl border border-border bg-zinc-950 p-4 h-48 overflow-y-auto font-mono text-xs space-y-1">
      {logs.map((l, i) => (
        <div key={i} className={cn("leading-relaxed", l.startsWith("✅") ? "text-emerald-400" : l.startsWith("⚠") ? "text-amber-400" : l.startsWith("🚀") ? "text-primary" : "text-zinc-400")}>
          {l}
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════
   Result Tree — expandable preview
══════════════════════════════════════════ */
function ResultTree({ structure }: { structure: ApiTopicWithSubtopics[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [preview, setPreview]   = useState<{ title: string; html: string } | null>(null);

  const toggle = (id: string) => setExpanded(prev => {
    const s = new Set(prev);
    s.has(id) ? s.delete(id) : s.add(id);
    return s;
  });

  return (
    <div className="space-y-4">
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border shrink-0">
              <Eye className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-foreground flex-1 truncate">{preview.title}</h3>
              <Button variant="ghost" size="icon" onClick={() => setPreview(null)}><X className="w-4 h-4" /></Button>
            </div>
            <div
              className="flex-1 overflow-y-auto p-6 prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: preview.html }}
            />
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
        {structure.map(topic => (
          <div key={topic.id}>
            <button onClick={() => toggle(topic.id)} className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-muted/30 transition-colors">
              {expanded.has(topic.id) ? <ChevronDown className="w-4 h-4 text-primary" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              <span className="font-bold text-sm text-foreground flex-1">{topic.title}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </button>
            {expanded.has(topic.id) && (
              <div className="bg-muted/10 pl-8 pr-4 pb-2 space-y-1">
                {topic.subtopics.map(sub => (
                  <div key={sub.id} className="flex items-center gap-2 py-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-sm text-foreground flex-1">{sub.title}</span>
                    <span className="text-xs text-muted-foreground mr-2">{sub.explanations.length} block{sub.explanations.length !== 1 ? "s" : ""}</span>
                    {sub.explanations[0] && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => setPreview({ title: sub.title, html: sub.explanations[0].text_content })}
                      >
                        <Eye className="w-3 h-3" /> Preview
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main Page
══════════════════════════════════════════ */
export default function AdminEliteLessonBuilder() {
  const { lessonId } = useParams<{ lessonId: string }>();

  const [step,        setStep]        = useState<1 | 2 | 3 | 4>(1);
  const [syllabus,    setSyllabus]    = useState<SyllabusInput | null>(null);
  const [techniques,  setTechniques]  = useState<string[]>(["first_principles", "feynman"]);
  const [building,    setBuilding]    = useState(false);
  const [logs,        setLogs]        = useState<string[]>([]);
  const [result,      setResult]      = useState<ApiTopicWithSubtopics[] | null>(null);
  const [buildStats,  setBuildStats]  = useState<{ topics: number; subtopics: number } | null>(null);

  const { data: lessonDetail } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn:  () => getLessonById(lessonId!),
    enabled:  !!lessonId,
  });
  const lesson = lessonDetail?.lesson;

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  const toggleTechnique = (id: string) => {
    setTechniques(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const handleBuild = async () => {
    if (!syllabus || !lessonId) return;
    setBuilding(true);
    setLogs([]);
    setResult(null);
    setBuildStats(null);

    const total = syllabus.topics.reduce((a, t) => a + t.subtopics.length, 0);
    addLog(`🚀 Starting elite build for "${lesson?.title ?? lessonId}"…`);
    addLog(`   ${syllabus.topics.length} topics · ${total} subtopics to generate`);
    addLog(`   Techniques: ${techniques.map(t => TECHNIQUES.find(x => x.id === t)?.label).join(", ") || "Standard"}`);
    addLog(`   This may take ${Math.ceil(total * 15 / 60)} – ${Math.ceil(total * 25 / 60)} minutes…`);

    try {
      const data = await adminEliteBuild(lessonId, syllabus, techniques);
      addLog(`✅ Done! Generated ${data.stats.topics} topics, ${data.stats.subtopics} subtopics.`);
      setResult(data.structure);
      setBuildStats(data.stats);
      setStep(4);
      toast.success(`Elite build complete — ${data.stats.subtopics} subtopics generated!`);
    } catch (e: unknown) {
      const msg = (e as Error).message;
      addLog(`⚠ Build failed: ${msg}`);
      toast.error(msg);
    } finally {
      setBuilding(false);
    }
  };

  const reset = () => { setSyllabus(null); setStep(1); setLogs([]); setResult(null); setBuildStats(null); };

  return (
    <AdminLayout
      title="Elite Lesson Builder"
      subtitle="AI-powered curriculum generation using First Principles & Feynman techniques"
    >
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">

        {/* Back link */}
        <Link to="/admin/lessons" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Lessons
        </Link>

        {/* Hero card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-900/30 via-card to-card border border-violet-500/20 p-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/25">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-foreground">{lesson?.title ?? "Loading…"}</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-lg">
                Upload a JSON syllabus and the AI engine will generate deeply structured, pedagogically rich content for every subtopic — including First Principles reasoning and Feynman teach-back exercises.
              </p>
            </div>
          </div>

          {/* Step trail */}
          <div className="flex items-center gap-4 mt-6 flex-wrap">
            <StepBadge n={1} label="Upload Syllabus" active={step === 1} done={step > 1} />
            <div className="h-px w-6 bg-border" />
            <StepBadge n={2} label="Choose Techniques" active={step === 2} done={step > 2} />
            <div className="h-px w-6 bg-border" />
            <StepBadge n={3} label="Generate" active={step === 3} done={step > 3} />
            <div className="h-px w-6 bg-border" />
            <StepBadge n={4} label="Review & Save" active={step === 4} done={false} />
          </div>
        </div>

        {/* ── Step 1: Upload ── */}
        {step === 1 && (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" /> Upload Syllabus JSON
            </h3>
            <UploadZone onParsed={(s) => { setSyllabus(s); setStep(2); }} />
          </div>
        )}

        {/* ── Step 2: Preview + Techniques ── */}
        {step === 2 && syllabus && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Syllabus Preview
              </h3>
              <SyllabusTree syllabus={syllabus} />
              <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5" onClick={reset}>
                <RotateCcw className="w-3.5 h-3.5" /> Change file
              </Button>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" /> Learning Techniques
              </h3>
              <p className="text-sm text-muted-foreground">Select the pedagogical techniques the AI will apply to every subtopic.</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {TECHNIQUES.map(tech => {
                  const active = techniques.includes(tech.id);
                  return (
                    <button
                      key={tech.id}
                      onClick={() => toggleTechnique(tech.id)}
                      className={cn(
                        "p-4 rounded-xl border-2 text-left transition-all group",
                        active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn("w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center", tech.color)}>
                          <tech.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-sm text-foreground">{tech.label}</span>
                        {active && <CheckCircle2 className="w-4 h-4 text-primary ml-auto" />}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{tech.desc}</p>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-3 pt-2">
                <Button onClick={() => setStep(3)} className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/20">
                  <Sparkles className="w-4 h-4" /> Continue to Generate
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 3: Generate ── */}
        {step === 3 && syllabus && (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" /> Generate Content
            </h3>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-700 dark:text-amber-300 space-y-1">
              <p className="font-semibold">⚡ Ready to generate {syllabus.topics.reduce((a, t) => a + t.subtopics.length, 0)} AI-powered subtopic blocks</p>
              <p className="text-xs opacity-80">The AI will call Gemini for each subtopic sequentially. This may take several minutes for large syllabuses.</p>
            </div>

            {logs.length > 0 && <GenerationLog logs={logs} />}

            <div className="flex gap-3">
              {!building && !result && (
                <Button
                  onClick={handleBuild}
                  className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg"
                >
                  <Play className="w-4 h-4" /> Start Elite Build
                </Button>
              )}
              {building && (
                <Button disabled className="gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating… please wait
                </Button>
              )}
              {!building && (
                <Button variant="outline" onClick={() => setStep(2)} className="gap-1.5">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </Button>
              )}
            </div>
          </div>
        )}

        {/* ── Step 4: Results ── */}
        {step === 4 && result && buildStats && (
          <div className="space-y-5">
            {/* Success banner */}
            <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-emerald-900/30 to-card border border-emerald-500/30 p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">Elite Build Complete!</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Generated <strong className="text-foreground">{buildStats.topics} topics</strong> and{" "}
                    <strong className="text-foreground">{buildStats.subtopics} subtopics</strong> with rich AI content. All content has been saved to the database.
                  </p>
                </div>
              </div>
            </div>

            {/* Review tree */}
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary" /> Review Generated Content
                </h3>
                <Link to={`/admin/lessons/${lessonId}/build`}>
                  <Button size="sm" variant="outline" className="gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Open Lesson Builder
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">Click any subtopic row to preview the generated HTML content.</p>
              <ResultTree structure={result} />
            </div>

            {/* Actions */}
            <div className="flex gap-3 flex-wrap">
              <Link to={`/admin/lessons/${lessonId}/build`}>
                <Button className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg">
                  <Layers className="w-4 h-4" /> Open in Lesson Builder
                </Button>
              </Link>
              <Button variant="outline" onClick={reset} className="gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" /> Build Another
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
