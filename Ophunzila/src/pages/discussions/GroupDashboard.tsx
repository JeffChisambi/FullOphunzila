import { useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Users, Calendar, CheckCircle2, Circle, ChevronRight, Lock, Target, Loader2 } from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { Button } from "@/components/ui/button";
import { getGroupDetails, DiscussionGroup } from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";

export default function GroupDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<DiscussionGroup | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchGroup = async () => {
    if (!id) return;
    try {
      const data = await getGroupDetails(id);
      setGroup(data);
    } catch (err) {
      console.error("Failed to load group:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, [id]);

  // Real-time synchronization.
  // Room prefix MUST be "discussion_" — that is the convention used by
  // emitToGroup() in socket.service.js and join_discussion on the server.
  useSocket(id ? `discussion_${id}` : null, {
    subtopic_unlocked: () => fetchGroup(),
    group_archived:    () => fetchGroup(),
    session_started:   () => fetchGroup(),
  });

  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    if (loading) {
      setTitle("Loading Group...");
      setSubtitle("");
    } else if (!group) {
      setTitle("Group Not Found");
      setSubtitle("");
    } else {
      setTitle(
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/discussions")}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-base leading-none">{group.name}</span>
            <span className="text-[10px] uppercase tracking-widest text-primary mt-1">{group.topic_title}</span>
          </div>
        </div>
      );
      setSubtitle("");
    }
  }, [loading, group, setTitle, setSubtitle, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="p-8 text-center text-muted-foreground">Discussion group not found.</div>
    );
  }

  // Find active subtopic using the ID provided by the backend
  const activeSubtopic = group.subtopics.find(s => s.id === group.active_subtopic_id);
  
  const totalQuestions = group.subtopics.reduce((acc, s) => acc + s.questions.length, 0);
  const completedQuestions = group.subtopics.reduce((acc, s) => 
    acc + s.questions.filter(q => q.status === 'Completed' || q.status === 'Finalized').length, 0
  );

  const activeIndex = activeSubtopic ? group.subtopics.findIndex(s => s.id === activeSubtopic.id) : -1;

  return (
    <div className="max-w-5xl mx-auto space-y-6 px-4 pb-12">
        
        {/* Mission Control (Next Recommended Action) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`border rounded-2xl p-6 relative overflow-hidden shadow-sm ${
            group.next_action?.type === 'primary' ? 'bg-primary/5 border-primary/20' : 
            group.next_action?.type === 'action' ? 'bg-emerald-500/5 border-emerald-500/20' :
            'bg-card border-border'
          }`}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${
                group.next_action?.type === 'primary' ? 'bg-primary/10 text-primary' : 
                group.next_action?.type === 'action' ? 'bg-emerald-500/10 text-emerald-500' :
                'bg-muted text-muted-foreground'
              }`}>
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Target className="w-6 h-6" />
                </motion.div>
              </div>
              <div>
                <h2 className="font-heading font-bold text-lg leading-tight mb-1">Mission Control</h2>
                <p className={`text-sm font-medium ${
                  group.next_action?.type === 'primary' ? 'text-primary' : 
                  group.next_action?.type === 'action' ? 'text-emerald-500' :
                  'text-muted-foreground'
                }`}>
                  {group.next_action?.text}
                </p>
              </div>
            </div>
            {group.next_action?.role === 'moderator' && (
              <div className="px-3 py-1.5 rounded-lg bg-primary text-white text-[10px] font-bold uppercase tracking-widest shadow-sm">
                Moderator Task
              </div>
            )}
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-primary/20 transition-all duration-1000" style={{ width: '100%' }}></div>
        </motion.div>

        {/* Top Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Deadline</span>
            </div>
            <div className="font-heading font-bold text-xl text-foreground">
              {new Date(group.deadline).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <div className="text-xs text-orange-500 mt-1 font-medium">Session: {group.daily_start_time}</div>
          </div>
          
          <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Users className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Study Group</span>
            </div>
            <div className="font-heading font-bold text-xl text-foreground">
              {group.current_members} <span className="text-muted-foreground text-sm font-normal">/ {group.max_members} Members</span>
            </div>
            <div className="flex -space-x-2 mt-2">
              {group.members.slice(0, 5).map((m, i) => (
                <div key={m.id} className="w-6 h-6 rounded-full bg-primary/20 border-2 border-card flex items-center justify-center text-[8px] font-bold text-primary overflow-hidden">
                  {m.avatar_url ? <img src={m.avatar_url} alt="" /> : m.name.charAt(0)}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Overall Progress</span>
            </div>
            <div className="flex items-end justify-between mb-2">
              <div className="font-heading font-bold text-2xl text-foreground leading-none">
                {totalQuestions > 0 ? Math.round((completedQuestions / totalQuestions) * 100) : 0}%
              </div>
              <div className="text-xs text-muted-foreground font-medium mb-0.5">{completedQuestions} of {totalQuestions} Questions</div>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${totalQuestions > 0 ? (completedQuestions / totalQuestions) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          
          {/* Main Active Area */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-heading font-bold text-xl">Current Focus</h2>
            
            {activeSubtopic ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-primary/10 via-card to-card border border-primary/20 rounded-2xl p-6 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                  <span className="text-9xl font-heading font-black">{group.subtopics.indexOf(activeSubtopic) + 1}</span>
                </div>
                
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                    Active Subtopic
                  </div>
                  <h3 className="font-heading font-bold text-2xl text-foreground mb-2">
                    {activeSubtopic.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-lg">
                    Work together to answer the required questions. Once finalized, the next subtopic will unlock automatically.
                  </p>
                  
                  <div className="bg-background/50 backdrop-blur-sm rounded-xl border border-border p-4 mb-6 space-y-3">
                    <div className="text-xs font-bold uppercase text-muted-foreground mb-1">Required Questions</div>
                    {activeSubtopic.questions.map(q => {
                      const isDone = q.status === 'Completed' || q.status === 'Finalized';
                      return (
                        <div key={q.id} className="flex items-start gap-3">
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className={`text-sm ${isDone ? 'text-muted-foreground line-through' : 'text-foreground font-medium'}`}>
                              {q.text}
                            </p>
                            <div className="text-[10px] font-semibold mt-1">
                              {isDone ? (
                                <span className="text-emerald-500">Finalized</span>
                              ) : (
                                <span className="text-orange-500">{q.status}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Button 
                    onClick={() => navigate(`/discussions/${id}/subtopic/${activeSubtopic.id}`)}
                    className="w-full sm:w-auto gap-2 shadow-lg shadow-primary/20"
                    size="lg"
                  >
                    Enter Discussion Area <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-10 text-center flex flex-col items-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-4" />
                <h3 className="font-heading font-bold text-xl mb-2">All Subtopics Completed!</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Great job! This discussion group has finished all required questions. You can browse the archive to review finalized answers.
                </p>
              </div>
            )}
          </div>

          {/* Subtopics Roadmap */}
          <div className="space-y-6">
            <h2 className="font-heading font-bold text-xl">Learning Roadmap</h2>
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="relative before:absolute before:inset-y-0 before:left-[11px] before:w-px before:bg-border space-y-6">
                {group.subtopics.map((sub, idx) => {
                  const isActive = sub.id === group.active_subtopic_id;
                  const isDone = group.status === 'Archived' || (activeIndex !== -1 && idx < activeIndex);
                  const isLocked = !isActive && !isDone;

                  return (
                    <div key={sub.id} className="relative flex gap-4">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 border-2 ${
                        isActive ? 'bg-primary border-primary text-primary-foreground shadow-md shadow-primary/20' :
                        isDone ? 'bg-emerald-500 border-emerald-500 text-white' :
                        'bg-card border-border text-muted-foreground'
                      }`}>
                        {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : 
                         isLocked ? <Lock className="w-3 h-3" /> :
                         <span className="text-[10px] font-bold">{idx + 1}</span>}
                      </div>
                      <div className={`flex flex-col pt-0.5 ${isLocked ? 'opacity-50' : ''}`}>
                        <span className={`text-sm font-bold leading-tight ${isActive ? 'text-primary' : 'text-foreground'}`}>
                          {sub.title}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">
                          {sub.questions.length} questions
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

      </div>
    </div>
  );
}
