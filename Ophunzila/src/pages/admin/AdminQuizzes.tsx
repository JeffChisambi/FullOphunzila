import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, HelpCircle, CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  getLevels, getAdminCourses, getLessonsByCourse,
  getQuizByLesson, adminCreateOrUpdateQuiz, adminAddQuestion, adminDeleteQuestion,
  adminEliteQuizBuild,
  ApiLesson, Level, ApiCourse, AdminQuiz, AdminQuestion,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";

export default function AdminQuizzes() {
  const qc = useQueryClient();
  const [selectedLevel,  setSelectedLevel]  = useState("all");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedLesson, setSelectedLesson] = useState("");
  const [addQOpen,       setAddQOpen]       = useState(false);
  const [deleteQ,        setDeleteQ]        = useState<AdminQuestion | null>(null);

  const [qText,    setQText]    = useState("");
  const [opts,     setOpts]     = useState(["", "", "", ""]);
  const [correct,  setCorrect]  = useState("0");
  const [passScore, setPassScore] = useState("80");

  const { data: levels  = [] } = useQuery({ queryKey: ["levels"], queryFn: getLevels });
  const { data: courses = [] } = useQuery({
    queryKey: ["admin-courses", selectedLevel],
    queryFn: () => getAdminCourses(selectedLevel !== "all" ? selectedLevel : undefined),
  });
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", selectedCourse],
    queryFn: () => getLessonsByCourse(selectedCourse),
    enabled: !!selectedCourse,
  });
  const { data: quizData, isLoading: quizLoading } = useQuery({
    queryKey: ["quiz", selectedLesson],
    queryFn: () => getQuizByLesson(selectedLesson),
    enabled: !!selectedLesson,
  });

  const quiz      = quizData?.quiz ?? null;
  const questions = quizData?.questions ?? [];

  const invalidateQuiz = () => qc.invalidateQueries({ queryKey: ["quiz", selectedLesson] });

  const quizMut = useMutation({
    mutationFn: () => adminCreateOrUpdateQuiz({ lessonId: selectedLesson, passScore: parseInt(passScore) }),
    onSuccess: () => { invalidateQuiz(); toast.success("Quiz settings saved."); },
    onError: (e: Error) => toast.error(e.message),
  });

  const eliteMut = useMutation({
    mutationFn: () => adminEliteQuizBuild(selectedLesson, 5),
    onSuccess: (data) => { invalidateQuiz(); toast.success(data.message); },
    onError: (e: Error) => toast.error(e.message),
  });

  const addQMut = useMutation({
    mutationFn: () => adminAddQuestion(quiz!.id, { text: qText.trim(), options: opts.map(o => o.trim()), correctIndex: parseInt(correct) }),
    onSuccess: () => { invalidateQuiz(); toast.success("Question added."); setAddQOpen(false); resetQ(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteQMut = useMutation({
    mutationFn: (id: string) => adminDeleteQuestion(id),
    onSuccess: () => { invalidateQuiz(); toast.success("Question deleted."); setDeleteQ(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  function resetQ() { setQText(""); setOpts(["", "", "", ""]); setCorrect("0"); }

  const selectedLessonName = lessons.find((l: ApiLesson) => l.id === selectedLesson)?.title;

  return (
    <AdminLayout title="Quizzes" subtitle="Build multiple-choice quizzes for lessons">
      <div className="p-4 lg:p-6 space-y-4">
        {/* Selectors */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={selectedLevel} onValueChange={(v) => { setSelectedLevel(v); setSelectedCourse(""); setSelectedLesson(""); }}>
            <SelectTrigger className="sm:w-40"><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {levels.map((l: Level) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedCourse} onValueChange={(v) => { setSelectedCourse(v); setSelectedLesson(""); }}>
            <SelectTrigger className="flex-1"><SelectValue placeholder="Select subject…" /></SelectTrigger>
            <SelectContent>
              {courses.map((c: ApiCourse) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedLesson} onValueChange={setSelectedLesson} disabled={!selectedCourse}>
            <SelectTrigger className="flex-1"><SelectValue placeholder="Select lesson…" /></SelectTrigger>
            <SelectContent>
              {lessons.map((l: ApiLesson) => <SelectItem key={l.id} value={l.id}>{l.lesson_order}. {l.title}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {!selectedLesson ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <HelpCircle size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">Select a lesson</p>
            <p className="text-sm text-muted-foreground">Choose a subject and lesson above to manage its quiz.</p>
          </div>
        ) : quizLoading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Quiz settings */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-heading font-semibold text-foreground">Quiz Settings</h3>
                  <p className="text-xs text-muted-foreground">{selectedLessonName}</p>
                </div>
                {quiz && <Badge className="bg-primary/15 text-primary border-primary/30">Active</Badge>}
              </div>
              <div className="flex items-end gap-3">
                <div className="space-y-1.5 flex-1 max-w-[160px]">
                  <Label>Pass Score (%)</Label>
                  <Input type="number" min={0} max={100} value={passScore}
                    onChange={(e) => setPassScore(e.target.value)} />
                </div>
                <Button size="sm" onClick={() => quizMut.mutate()} disabled={quizMut.isPending}>
                  {quizMut.isPending ? "Saving…" : quiz ? "Update Quiz" : "Create Quiz"}
                </Button>
              </div>
            </div>

            {/* Questions */}
            {quiz && (
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground">Questions</h3>
                    <p className="text-xs text-muted-foreground">{questions.length} question{questions.length !== 1 ? "s" : ""}</p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button size="sm" onClick={() => eliteMut.mutate()} disabled={eliteMut.isPending} className="flex-1 sm:flex-none gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md border-0 shadow-violet-500/20">
                      <Sparkles size={14} className={eliteMut.isPending ? "animate-pulse" : ""} /> {eliteMut.isPending ? "Generating…" : "AI Generate (5)"}
                    </Button>
                    <Button size="sm" onClick={() => setAddQOpen(true)} className="flex-1 sm:flex-none gap-2">
                      <Plus size={14} /> Add Manual
                    </Button>
                  </div>
                </div>

                {questions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                    <HelpCircle size={32} className="text-muted-foreground mb-2 opacity-40" />
                    <p className="text-sm font-medium text-foreground">No questions yet</p>
                    <p className="text-xs text-muted-foreground mb-4">You can manually add MCQ questions, or let the AI automatically generate them based on the lesson's content.</p>
                    <Button size="sm" onClick={() => eliteMut.mutate()} disabled={eliteMut.isPending} className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md border-0 shadow-violet-500/20">
                      <Sparkles size={14} className={eliteMut.isPending ? "animate-pulse" : ""} /> {eliteMut.isPending ? "Generating Questions…" : "Generate with AI"}
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {questions.map((q: AdminQuestion, qi: number) => (
                      <div key={q.id} className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{qi + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground text-sm mb-2">{q.text}</p>
                            <div className="space-y-1">
                              {q.options.map((opt: string, oi: number) => (
                                <div key={oi} className={`flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg ${oi === q.correct_index ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground"}`}>
                                  {oi === q.correct_index ? <CheckCircle2 size={12} /> : <span className="w-3 h-3 rounded-full border border-muted-foreground/30 shrink-0" />}
                                  {opt}
                                </div>
                              ))}
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-destructive hover:bg-destructive/10 shrink-0" onClick={() => setDeleteQ(q)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Question dialog */}
      <Dialog open={addQOpen} onOpenChange={setAddQOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">Add Question</DialogTitle>
            <DialogDescription>Create a multiple-choice question with 4 options.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Question Text</Label>
              <Input placeholder="e.g. What is photosynthesis?" value={qText} onChange={(e) => setQText(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Options — select the correct answer</Label>
              <RadioGroup value={correct} onValueChange={setCorrect} className="space-y-2">
                {opts.map((opt, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <RadioGroupItem value={String(i)} id={`opt-${i}`} />
                    <Input placeholder={`Option ${i + 1}`} value={opt} onChange={(e) => { const a = [...opts]; a[i] = e.target.value; setOpts(a); }} />
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAddQOpen(false); resetQ(); }}>Cancel</Button>
            <Button onClick={() => addQMut.mutate()}
              disabled={!qText.trim() || opts.some(o => !o.trim()) || addQMut.isPending}>
              {addQMut.isPending ? "Adding…" : "Add Question"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete question */}
      <AlertDialog open={!!deleteQ} onOpenChange={() => setDeleteQ(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">Delete Question?</AlertDialogTitle>
            <AlertDialogDescription>This question will be permanently removed from the quiz.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteQ && deleteQMut.mutate(deleteQ.id)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
