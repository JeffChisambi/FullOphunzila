import { useState, useEffect, useRef, type KeyboardEvent } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, CheckCircle2, ThumbsUp, MessageSquare, Send,
  Award, Paperclip, AlertCircle, Loader2, Save, ShieldCheck,
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { Button } from "@/components/ui/button";
import { useSocket } from "@/hooks/useSocket";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  getDiscussionThread, postDiscussionMessage, updateDiscussionDraft,
  finalizeDiscussionDraft, toggleDiscussionVote, getGroupDetails,
  DiscussionThread, DiscussionMessage, DiscussionGroup,
} from "@/lib/api";

/* --- Per-user colour system --------------------------------------------------
   10 distinct palette entries.  Each colour is three literal Tailwind class
   strings so the purger never removes them.
------------------------------------------------------------------------------- */
const USER_PALETTE = [
  { avatar: "bg-violet-500/20 text-violet-400 ring-violet-500/40",   bubble: "border-violet-500/25 bg-violet-500/5",   name: "text-violet-400"  },
  { avatar: "bg-sky-500/20 text-sky-400 ring-sky-500/40",             bubble: "border-sky-500/25 bg-sky-500/5",         name: "text-sky-400"     },
  { avatar: "bg-emerald-500/20 text-emerald-400 ring-emerald-500/40", bubble: "border-emerald-500/25 bg-emerald-500/5", name: "text-emerald-400" },
  { avatar: "bg-rose-500/20 text-rose-400 ring-rose-500/40",          bubble: "border-rose-500/25 bg-rose-500/5",       name: "text-rose-400"    },
  { avatar: "bg-amber-500/20 text-amber-400 ring-amber-500/40",       bubble: "border-amber-500/25 bg-amber-500/5",     name: "text-amber-400"   },
  { avatar: "bg-cyan-500/20 text-cyan-400 ring-cyan-500/40",          bubble: "border-cyan-500/25 bg-cyan-500/5",       name: "text-cyan-400"    },
  { avatar: "bg-fuchsia-500/20 text-fuchsia-400 ring-fuchsia-500/40", bubble: "border-fuchsia-500/25 bg-fuchsia-500/5", name: "text-fuchsia-400" },
  { avatar: "bg-lime-500/20 text-lime-400 ring-lime-500/40",          bubble: "border-lime-500/25 bg-lime-500/5",       name: "text-lime-400"    },
  { avatar: "bg-orange-500/20 text-orange-400 ring-orange-500/40",    bubble: "border-orange-500/25 bg-orange-500/5",   name: "text-orange-400"  },
  { avatar: "bg-teal-500/20 text-teal-400 ring-teal-500/40",          bubble: "border-teal-500/25 bg-teal-500/5",       name: "text-teal-400"    },
];

function getUserColour(userId: string) {
  const hash = userId.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return USER_PALETTE[hash % USER_PALETTE.length];
}

export default function QuestionDiscussionView() {
  const { id: groupId, qId: threadId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [thread,       setThread]       = useState<DiscussionThread | null>(null);
  const [group,        setGroup]        = useState<DiscussionGroup  | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [message,      setMessage]      = useState("");
  const [draftContent, setDraftContent] = useState("");

  // Separate loading flags for each action — prevents double-submits and
  // gives each button its own spinner without blocking the others.
  const [sendingMsg,       setSendingMsg]       = useState(false);
  const [savingDraft,      setSavingDraft]      = useState(false);
  const [finalizing,       setFinalizing]       = useState(false);
  const [draftSaved,       setDraftSaved]       = useState(false); // transient ✓ indicator
  const [confirmFinalize,  setConfirmFinalize]  = useState(false); // two-step confirmation

  const scrollRef = useRef<HTMLDivElement>(null);

  // -- Data fetching -----------------------------------------------------------
  const fetchData = async () => {
    if (!threadId || !groupId) return;
    try {
      const [tData, gData] = await Promise.all([
        getDiscussionThread(threadId),
        getGroupDetails(groupId),
      ]);
      setThread(tData);
      setGroup(gData);
      setDraftContent(tData.draft_content || "");
    } catch (err) {
      console.error("Fetch thread error:", err);
      toast.error("Failed to load thread. Please refresh.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [threadId]);

  // -- Real-time ---------------------------------------------------------------
  useSocket(threadId ? `thread_${threadId}` : null, {
    new_message: (msg: DiscussionMessage) => {
      setThread(prev => prev ? { ...prev, messages: [...prev.messages, msg] } : null);
      // Scroll to bottom when a new message arrives
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    },
    draft_updated: ({ content }: { content: string }) => {
      setDraftContent(content);
    },
    question_finalized: ({ content }: { content: string }) => {
      setThread(prev => prev ? { ...prev, final_answer_text: content, status: "Finalized" } : null);
      toast.success("The collaborative answer has been finalized!");
    },
    vote_updated: ({ target_id, count }: { target_id: string; count: number }) => {
      setThread(prev => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.map(m =>
            m.id === target_id ? { ...m, vote_count: count } : m
          ),
        };
      });
    },
  });

  // -- Current-user role in this group ----------------------------------------
  // We compare against currentUser.id from the auth context.  Only moderators
  // and creators may finalize — everyone else sees a read-only label.
  const myMembership = group?.members.find(m => m.id === currentUser?.id);
  const canFinalize   = myMembership?.role === "moderator" || myMembership?.role === "creator";

  // -- Handlers ----------------------------------------------------------------

  const handleSendMessage = async () => {
    if (!message.trim() || !threadId || sendingMsg) return;
    setSendingMsg(true);
    try {
      await postDiscussionMessage(threadId, { content: message, is_proposed_answer: false });
      setMessage("");
    } catch (err: any) {
      toast.error(err?.message || "Failed to send message.");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleVote = async (msgId: string) => {
    try {
      const { action, count } = await toggleDiscussionVote(msgId, "message");
      setThread(prev => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.map(m =>
            m.id === msgId ? { ...m, vote_count: count, has_voted: action === "added" } : m
          ),
        };
      });
    } catch (err: any) {
      toast.error(err?.message || "Could not register vote.");
    }
  };

  const handleSaveDraft = async () => {
    if (!threadId || savingDraft) return;
    setSavingDraft(true);
    try {
      await updateDiscussionDraft(threadId, draftContent);
      // Show a transient ✓ on the button for 2 s, then reset
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 2000);
      toast.success("Draft saved — all members can now see your changes.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save draft.");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleFinalize = async () => {
    if (!threadId || finalizing) return;

    if (!confirmFinalize) {
      setConfirmFinalize(true);
      return;
    }
    setConfirmFinalize(false);
    setFinalizing(true);
    try {
      await finalizeDiscussionDraft(threadId);
      toast.success("Answer finalized! The group can now progress.");
      fetchData(); // Re-fetch to get the locked final_answer_text
    } catch (err: any) {
      // Provide a specific, actionable error message instead of a generic one
      const msg = err?.message || "Failed to finalize.";
      if (msg.toLowerCase().includes("permission")) {
        toast.error("Only the group creator or moderator can finalize answers.");
      } else if (msg.toLowerCase().includes("empty")) {
        toast.error("The collaborative draft is empty — add content before finalizing.");
      } else {
        toast.error(msg);
      }
    } finally {
      setFinalizing(false);
    }
  };

  // -- Keyboard shortcut: Enter sends, Shift+Enter = new line -----------------
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  const isFinalized = !!thread?.final_answer_text;
  const subtopic    = group?.subtopics.find(s => s.questions.some(q => q.id === thread?.question_id));

  useEffect(() => {
    if (loading) {
      setTitle("Entering Discussion...");
      setSubtitle("");
    } else if (thread && group) {
      setTitle(
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/discussions/${groupId}`)}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-base leading-none">Question Thread</span>
            {subtopic && (
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
                {subtopic.title}
              </span>
            )}
          </div>
        </div>
      );
      setSubtitle("");
    }
  }, [loading, thread, group, subtopic, setTitle, setSubtitle, navigate, groupId]);

  // -- Render guards -----------------------------------------------------------
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  if (!thread || !group) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-28">

        {/* -- Collaborative Answer Builder -------------------------------- */}
        <div className={`border rounded-2xl p-6 shadow-sm relative overflow-hidden transition-all ${
          isFinalized
            ? "bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/20"
            : "bg-card border-border"
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${
              isFinalized ? "text-emerald-500" : "text-primary"
            }`}>
              {isFinalized ? <Award className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {isFinalized ? "Final Accepted Answer" : "Collaborative Answer Builder"}
            </h3>

            {/* Contributor avatars */}
            {!isFinalized && thread.contributors.length > 0 && (
              <div className="flex items-center -space-x-2">
                {thread.contributors.slice(0, 3).map((c, i) => (
                  <div
                    key={i}
                    title={c.name}
                    className="w-6 h-6 rounded-full bg-muted border-2 border-card overflow-hidden"
                  >
                    {c.avatar_url ? (
                      <img src={c.avatar_url} alt={c.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[8px] font-bold text-primary bg-primary/10">
                        {c.name.charAt(0)}
                      </div>
                    )}
                  </div>
                ))}
                {thread.contributors.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-primary/10 border-2 border-card flex items-center justify-center text-[8px] font-bold text-primary">
                    +{thread.contributors.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>

          {isFinalized ? (
            /* -- Locked finalized answer ----------------------------------- */
            <div className="bg-background/40 backdrop-blur-sm rounded-xl p-5 border border-emerald-500/10">
              <p className="text-foreground leading-relaxed text-lg italic">
                "{thread.final_answer_text}"
              </p>
              <div className="mt-4 pt-4 border-t border-emerald-500/10 flex items-center justify-between text-[10px] text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Verified by Group Consensus</span>
                </div>
                <span className="font-bold uppercase tracking-tighter">Archived in Study Guide</span>
              </div>
            </div>
          ) : (
            /* -- Editable draft -------------------------------------------- */
            <div className="space-y-4">
              <textarea
                placeholder="Start building the final answer together... (e.g., Photosynthesis is the process by which...)"
                className="w-full bg-background/50 border border-border rounded-xl p-4 text-sm focus:outline-none focus:border-primary min-h-[120px] resize-none transition-colors"
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
              />

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
                <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  Collaborative edits are tracked for your participation score.
                </p>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {/* -- Update Draft button -------------------------------- */}
                  <Button
                    onClick={handleSaveDraft}
                    disabled={savingDraft || !draftContent.trim()}
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-none gap-1.5 transition-all"
                  >
                    {savingDraft ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : draftSaved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    {draftSaved ? "Saved!" : "Update Draft"}
                  </Button>

                  {/* -- Finalize button — only visible to moderators/creators -- */}
                  {canFinalize ? (
                    confirmFinalize ? (
                      <div className="flex-1 sm:flex-none flex items-center gap-1.5">
                        <Button
                          onClick={handleFinalize}
                          disabled={finalizing}
                          size="sm"
                          className="gap-1.5 bg-emerald-500 hover:bg-emerald-600"
                        >
                          {finalizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                          Confirm
                        </Button>
                        <Button
                          onClick={() => setConfirmFinalize(false)}
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                    <Button
                      onClick={handleFinalize}
                      disabled={finalizing || !draftContent.trim()}
                      size="sm"
                      className="flex-1 sm:flex-none gap-1.5 bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-500/20"
                    >
                      {finalizing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                      Finalize Answer
                    </Button>
                    )
                  ) : (
                    <div className="flex-1 sm:flex-none px-3 py-1.5 text-[10px] text-muted-foreground bg-muted rounded-lg text-center">
                      Only moderators can finalize
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* -- Pinned question prompt -------------------------------------- */}
        <div className="bg-muted/50 border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest bg-primary/10 text-primary">
              Question Prompt
            </div>
          </div>
          <h2 className="font-heading font-bold text-xl text-foreground leading-tight">
            {thread.question_text}
          </h2>
        </div>

        {/* -- Threaded discussion messages -------------------------------- */}
        <div className="space-y-4 pt-4">
          <h3 className="font-heading font-bold text-lg flex items-center gap-2">
            Discussion Thread{" "}
            <span className="text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
              {thread.messages.length}
            </span>
          </h3>

          {thread.messages.length === 0 && !isFinalized ? (
            <div className="text-center py-10 text-muted-foreground border border-dashed border-border rounded-xl">
              <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No answers proposed yet. Be the first to start the discussion!</p>
            </div>
          ) : (
            <div className="space-y-5">
              {thread.messages.map((reply, idx) => {
                const colour     = getUserColour(reply.user_id);
                const isHighVote = reply.vote_count >= 3;
                return (
                  <motion.div
                    key={reply.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                    className="flex gap-4"
                  >
                    {/* Avatar — unique colour ring per user */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden ring-2 ${colour.avatar}`}>
                      {reply.avatar_url ? (
                        <img src={reply.avatar_url} alt={reply.user_name} className="w-full h-full object-cover" />
                      ) : (
                        <span>{reply.user_name.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Username — tinted with user's colour */}
                        <span className={`text-sm font-bold ${colour.name}`}>{reply.user_name}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(reply.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {reply.is_proposed_answer && (
                          <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            Proposed Answer
                          </span>
                        )}
                        {reply.is_final_answer && (
                          <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Award className="w-3 h-3" /> Final Answer
                          </span>
                        )}
                      </div>

                      {/* Bubble — coloured by user, highlighted if high-voted */}
                      <div className={`border rounded-2xl rounded-tl-none p-4 shadow-sm text-sm text-foreground leading-relaxed transition-all ${
                        isHighVote
                          ? "border-primary/40 ring-1 ring-primary/20 bg-primary/5"
                          : colour.bubble
                      }`}>
                        {reply.content}
                      </div>

                      <div className="flex items-center gap-4 pt-1 px-2 text-xs text-muted-foreground font-medium">
                        <button
                          onClick={() => handleVote(reply.id)}
                          className={`flex items-center gap-1.5 transition-colors ${
                            reply.has_voted ? "text-primary" : "hover:text-primary"
                          }`}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${reply.has_voted ? "fill-primary" : ""}`} />
                          {reply.vote_count}
                        </button>

                        {!isFinalized && isHighVote && (
                          <span className="ml-auto flex items-center gap-1 text-emerald-500 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Top answer
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              {/* Scroll anchor */}
              <div ref={scrollRef} />
            </div>
          )}
        </div>
      {/* -- Fixed message input ---------------------------------------------- */}
      {!isFinalized && (
        <div className="fixed bottom-0 lg:bottom-4 left-0 lg:left-64 right-0 bg-background/80 backdrop-blur-xl border-t border-border p-3 lg:p-4 z-20">
          <div className="max-w-4xl mx-auto flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your answer, ideas, or ask for clarification… (Enter to send)"
                className="w-full bg-card border border-border rounded-2xl px-4 py-3 pr-4 text-sm focus:outline-none focus:border-primary resize-none min-h-[60px] max-h-[120px] transition-colors"
                rows={1}
              />
            </div>

            <Button
              onClick={handleSendMessage}
              disabled={sendingMsg || !message.trim()}
              className="h-[60px] px-6 rounded-2xl gap-2 shadow-md mb-[2px] shrink-0"
            >
              {sendingMsg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
