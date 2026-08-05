import { useState, useEffect, useCallback } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Clock, CheckCircle, Plus, Archive, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { Button } from "@/components/ui/button";
import { getRecommendedDiscussions, getJoinedDiscussions, DiscussionRecommendedGroup, DiscussionGroup } from "@/lib/api";

export default function DiscussionsHub() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'Active' | 'Archived'>('Active');
  const [recommended, setRecommended] = useState<DiscussionRecommendedGroup[]>([]);
  const [joined, setJoined] = useState<DiscussionGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recData, joinData] = await Promise.all([
        getRecommendedDiscussions(),
        getJoinedDiscussions()
      ]);
      setRecommended(recData);
      setJoined(joinData);
    } catch (err) {
      console.error("Failed to load discussions:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDiscussions = joined.filter(d => d.status === activeTab);
  const { setTitle, setSubtitle, setHeaderRight } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle("Structured Discussions");
    setSubtitle("Collaborative, topic-based learning groups");
    setHeaderRight(
      <Button onClick={() => navigate("/discussions/new")} className="gap-2">
        <Plus className="w-4 h-4" /> New Group
      </Button>
    );
    return () => setHeaderRight(undefined);
  }, [setTitle, setSubtitle, setHeaderRight, navigate]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Recommendations Section */}
        {activeTab === 'Active' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-2 h-2 rounded-full bg-primary" 
              />
              <h2 className="font-heading font-bold text-xl">Recommended for You</h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
              </div>
            ) : recommended.length === 0 ? (
              <div className="p-8 text-center bg-muted/30 rounded-2xl border border-dashed border-border text-muted-foreground text-sm">
                No new recommendations. Keep learning to unlock more groups!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommended.map((rec, idx) => (
                  <motion.div
                    key={rec.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-primary/5 border border-primary/20 rounded-2xl p-5 relative overflow-hidden group hover:border-primary/40 transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-primary mb-1 block">
                          {rec.subject} • {rec.topic_title}
                        </span>
                        <h3 className="font-heading font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                          {rec.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground bg-background/50 p-2 rounded-lg border border-primary/10 mb-4 italic">
                      "{rec.recommendation_reason}"
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-3 border-t border-primary/10">
                      <div className="flex items-center gap-2">
                        <Users className="w-3 h-3" />
                        <span>{rec.current_members}/{rec.max_members} Members</span>
                      </div>
                      <Button 
                        size="xs" 
                        onClick={async () => {
                          try {
                            const { joinDiscussionGroup } = await import("@/lib/api");
                            await joinDiscussionGroup(rec.id);
                            await loadData();
                            navigate(`/discussions/${rec.id}`);
                          } catch (err) {
                            toast.error("Failed to join group.");
                          }
                        }}
                        className="h-7 text-[10px] hover:bg-primary"
                      >
                        Join & View
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-border">
          <button
            onClick={() => setActiveTab('Active')}
            className={`pb-3 text-sm font-semibold transition-colors relative ${
              activeTab === 'Active' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Active Groups
            {activeTab === 'Active' && (
              <motion.div layoutId="discTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('Archived')}
            className={`pb-3 text-sm font-semibold transition-colors relative ${
              activeTab === 'Archived' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Archive
            {activeTab === 'Archived' && (
              <motion.div layoutId="discTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>

        {/* Discussion Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
             Array.from({ length: 3 }).map((_, i) => (
               <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />
             ))
          ) : filteredDiscussions.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground bg-card rounded-2xl border border-dashed border-border">
              <Archive className="w-8 h-8 mx-auto mb-3 opacity-20" />
              <p>No {activeTab.toLowerCase()} discussions found.</p>
            </div>
          ) : (
            filteredDiscussions.map((group, idx) => {
              // Calculate progress safely
              const subtopics = group.subtopics || [];
              const totalQs = subtopics.reduce((acc, s) => acc + (s.questions?.length || 0), 0);
              const doneQs = subtopics.reduce((acc, s) => acc + (s.questions || []).filter(q => q.status === 'Finalized' || q.status === 'Completed').length, 0);
              const progress = totalQs > 0 ? Math.round((doneQs / totalQs) * 100) : 0;

              return (
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => navigate(`/discussions/${group.id}`)}
                  className="group flex flex-col bg-card rounded-2xl border border-border p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1 block">
                        {group.topic_title}
                      </span>
                      <h3 className="font-heading font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                        {group.name}
                      </h3>
                    </div>
                    {group.status === 'Archived' && (
                      <div className="bg-muted text-muted-foreground px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                        Archived
                      </div>
                    )}
                  </div>

                  <div className="flex-1" />

                  {/* Progress bar */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-muted-foreground">Completion</span>
                      <span className="text-foreground">{progress}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-primary'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-4 border-t border-border">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{group.current_members}/{group.max_members}</span>
                      </div>
                      {group.status === 'Active' && (
                        <div className="flex items-center gap-1 text-orange-500 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(group.deadline).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all group-hover:translate-x-1" />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

    </div>
  );
}
