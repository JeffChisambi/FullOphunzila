import { useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Circle, MessageSquare, AlertCircle, Loader2 } from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { Button } from "@/components/ui/button";
import { getGroupDetails, DiscussionGroup } from "@/lib/api";

export default function SubtopicView() {
  const { id, subId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<DiscussionGroup | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        const data = await getGroupDetails(id);
        setGroup(data);
      } catch (err) {
        console.error("Failed to load group:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);
  
  const subtopic = group?.subtopics.find(s => s.id === subId);
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    if (loading) {
      setTitle("Loading Subtopic..."); setSubtitle("");
    } else if (!group || !subtopic) {
      setTitle("Not Found"); setSubtitle("");
    } else {
      setTitle(
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/discussions/${id}`)}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-base leading-none">Subtopic Discussion</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">{group.name}</span>
          </div>
        </div>
      );
      setSubtitle("");
    }
  }, [loading, group, subtopic, setTitle, setSubtitle, navigate, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  if (!group || !subtopic) {
    return (
      <div className="p-8 text-center text-muted-foreground">Subtopic not found.</div>
    );
  }

  const completedCount = subtopic.questions.filter(q => q.status === 'Completed' || q.status === 'Finalized').length;
  const progress = Math.round((completedCount / subtopic.questions.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 pb-12">
        
        {/* Pinned Subtopic Header */}
        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                Current Focus
              </div>
              <h2 className="font-heading font-bold text-2xl text-foreground mb-2">{subtopic.title}</h2>
              <p className="text-sm text-muted-foreground">
                Discuss and finalize answers for all questions below to unlock the next topic. 
                Focus on clarity and collaborative refinement.
              </p>
            </div>
            
            <div className="shrink-0 bg-background/50 rounded-xl p-4 border border-border min-w-[180px]">
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="text-muted-foreground uppercase tracking-wider">Progress</span>
                <span className="text-primary">{progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-[10px] font-medium text-muted-foreground text-right">
                {completedCount} of {subtopic.questions.length} completed
              </div>
            </div>
          </div>
        </div>

        {/* Question Checklist */}
        <div className="space-y-4 pt-2">
          <h3 className="font-heading font-bold text-lg flex items-center gap-2">
            Discussion Prompts <span className="text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{subtopic.questions.length}</span>
          </h3>
          
          <div className="grid gap-3">
            {subtopic.questions.map((q, idx) => {
              const isDone = q.status === 'Completed' || q.status === 'Finalized';
              const isInProgress = q.status === 'In Discussion' || q.status === 'Proposed Answer';
              
              return (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => navigate(`/discussions/${id}/question/${q.thread_id || q.id}`)}
                  className={`group relative bg-card border rounded-xl p-4 flex items-start sm:items-center gap-4 transition-all cursor-pointer ${
                    isDone 
                      ? 'border-emerald-500/20 bg-emerald-500/5 opacity-80' 
                      : isInProgress 
                        ? 'border-primary/30 shadow-md shadow-primary/5' 
                        : 'hover:border-primary/20 hover:shadow-sm'
                  }`}
                >
                  <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    isDone ? 'bg-emerald-500/10 text-emerald-500' : 
                    isInProgress ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                  }`}>
                    {isDone ? <CheckCircle2 className="w-6 h-6" /> : <MessageSquare className="w-5 h-5" />}
                  </div>
                  
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${isDone ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                      {q.text}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${
                        isDone ? 'text-emerald-500' : isInProgress ? 'text-primary' : 'text-muted-foreground'
                      }`}>
                        {q.status}
                      </span>
                      {isInProgress && (
                        <div className="flex items-center gap-1">
                          <motion.div 
                            animate={{ scale: [1, 1.2, 1] }} 
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="w-1 h-1 rounded-full bg-primary" 
                          />
                          <span className="text-[10px] text-primary font-medium italic">Active Discussion</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <Button size="xs" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex">
                    View Thread
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-5 flex gap-4 items-start">
          <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-blue-500 mb-1">Collaboration Guidelines</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              These discussions are designed to help you internalize complex concepts. 
              Avoid providing direct answers; instead, ask probing questions and build upon 
              each other's explanations until a comprehensive answer is formed.
            </p>
          </div>
        </div>
    </div>
  );
}
