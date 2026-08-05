import { useState, useEffect, useRef, type FormEvent } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { 
  ArrowLeft, BookOpen, Clock, Users, CalendarDays, CheckCircle2, 
  Loader2, ChevronDown, Check, Shield, ShieldAlert, Mail, UserPlus, X, Plus
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getAvailableDiscussionTopics, createDiscussionGroup, checkStudentAvailability } from "@/lib/api";

const HOURS_12 = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
const PERIODS = ["AM", "PM"];

function TimePicker({ value, onChange }: { value: string, onChange: (val: string) => void }) {
  const [h24, m] = value.split(":").map(Number);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  const h12Str = h12.toString().padStart(2, "0");
  const mStr = m.toString().padStart(2, "0");

  const updateTime = (newH12: string, newM: string, newPeriod: string) => {
    let hour = parseInt(newH12);
    if (newPeriod === "PM" && hour < 12) hour += 12;
    if (newPeriod === "AM" && hour === 12) hour = 0;
    onChange(`${hour.toString().padStart(2, "0")}:${newM}`);
  };
  
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          className="flex-1 justify-start font-normal h-12 rounded-xl border-border px-4"
        >
          <Clock className="mr-2 h-4 w-4 text-primary" />
          {h12}:{mStr} {period}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2 rounded-2xl border-border shadow-2xl" align="start">
        <div className="flex gap-1 h-48">
          <ScrollArea className="flex-1 pr-1 border-r border-border/50">
            <div className="flex flex-col gap-1 p-1">
              {HOURS_12.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  onClick={() => updateTime(hour, mStr, period)}
                  className={cn(
                    "w-full text-center py-1.5 rounded-lg text-xs font-bold transition-all",
                    h12Str === hour 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  )}
                >
                  {hour}
                </button>
              ))}
            </div>
          </ScrollArea>
          <ScrollArea className="flex-1 px-1 border-r border-border/50">
            <div className="flex flex-col gap-1 p-1">
              {MINUTES.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => updateTime(h12Str, min, period)}
                  className={cn(
                    "w-full text-center py-1.5 rounded-lg text-xs font-bold transition-all",
                    mStr === min 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  )}
                >
                  {min}
                </button>
              ))}
            </div>
          </ScrollArea>
          <div className="flex flex-col gap-1 p-1 w-14">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateTime(h12Str, mStr, p)}
                className={cn(
                  "w-full text-center py-1.5 rounded-lg text-xs font-bold transition-all",
                  period === p 
                    ? "bg-primary text-white shadow-sm" 
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function CreateDiscussion() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState<{ id: string, title: string, lesson_title: string }[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showTopicMenu, setShowTopicMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowTopicMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const [formData, setFormData] = useState({
    topic_id: "",
    name: "",
    deadline: "",
    max_members: 3,
    daily_start_time: "18:00",
    daily_end_time: "19:00",
    is_private: false,
    invitations: [] as string[]
  });

  const [inviteEmail, setInviteEmail] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);

  const addInvitation = async () => {
    if (!inviteEmail || !inviteEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    
    if (formData.invitations.includes(inviteEmail)) {
      toast.info("This student is already on your invitation list.");
      setInviteEmail("");
      return;
    }

    setIsChecking(true);
    try {
      const result = await checkStudentAvailability(inviteEmail);
      if (result.exists && result.available) {
        setFormData({
          ...formData,
          invitations: [...formData.invitations, inviteEmail]
        });
        toast.success(`Success! ${result.name || inviteEmail} is available and will be invited.`);
        setInviteEmail("");
      } else if (!result.exists) {
        toast.error("Student not found. Please verify the email address.");
      } else {
        toast.warning(`${result.name || inviteEmail} is currently not available for new groups.`);
      }
    } catch (err) {
      console.error("Availability check failed:", err);
      toast.error("Failed to verify student availability. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const removeInvitation = (email: string) => {
    setFormData({
      ...formData,
      invitations: formData.invitations.filter(i => i !== email)
    });
  };

  useEffect(() => {
    if (date) {
      setFormData(prev => ({ ...prev, deadline: format(date, "yyyy-MM-dd") }));
    }
  }, [date]);

  useEffect(() => {
    async function loadTopics() {
      try {
        const data = await getAvailableDiscussionTopics();
        setTopics(data);
      } catch (err) {
        console.error("Failed to load available topics:", err);
      } finally {
        setLoadingTopics(false);
      }
    }
    loadTopics();
  }, []);

  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();

  useEffect(() => {
    setTitle(
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/discussions")}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-heading font-bold text-lg">Create Discussion Group</span>
      </div>
    );
    setSubtitle("");
  }, [setTitle, setSubtitle, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.topic_id || !formData.name || !formData.deadline) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const group = await createDiscussionGroup({
        ...formData,
        max_members: Number(formData.max_members)
      });
      navigate(`/discussions/${group.id}`);
    } catch (err) {
      console.error("Failed to create group:", err);
      toast.error("Failed to create discussion group. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 px-4 pb-12">
        
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="mb-8">
            <h2 className="font-heading font-bold text-2xl text-foreground mb-2 text-primary">New Collaborative Session</h2>
            <p className="text-sm text-muted-foreground">
              Set up a structured discussion group. Choose a topic, invite peers, and work together through guided questions to achieve mastery.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Topic Selection */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-foreground flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> Select Unlocked Topic
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                  Progression Gated
                </span>
              </label>
              
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShowTopicMenu(!showTopicMenu)}
                  disabled={loadingTopics}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                    showTopicMenu
                      ? "border-primary bg-primary/5 text-primary shadow-sm"
                      : "bg-background border-border hover:border-primary/30 text-foreground"
                  } disabled:opacity-50`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <BookOpen size={16} className={showTopicMenu ? "text-primary" : "text-muted-foreground"} />
                    <span className="truncate">
                      {loadingTopics
                        ? "Loading completed topics..."
                        : formData.topic_id
                        ? topics.find(t => t.id === formData.topic_id)?.title
                        : "Select Unlocked Topic..."}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {loadingTopics && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                    <ChevronDown size={14} className={`transition-transform duration-200 text-muted-foreground ${showTopicMenu ? "rotate-180 text-primary" : ""}`} />
                  </div>
                </button>

                {showTopicMenu && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-60 overflow-y-auto">
                    <div className="p-1.5">
                      {topics.map(topic => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, topic_id: topic.id });
                            setShowTopicMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                            formData.topic_id === topic.id
                              ? "bg-primary text-white shadow-md shadow-primary/20"
                              : "text-foreground hover:bg-primary/5 hover:text-primary"
                          }`}
                        >
                          <BookOpen size={14} className="shrink-0 opacity-70" />
                          <div className="flex-1 min-w-0">
                            <div className="truncate">{topic.title}</div>
                            <div className={`text-[10px] truncate ${formData.topic_id === topic.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                              from {topic.lesson_title}
                            </div>
                          </div>
                          {formData.topic_id === topic.id && <Check size={14} className="shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <p className="text-[10px] text-muted-foreground ml-1">
                <span className="text-primary font-bold">Why these topics?</span> Discussion groups are an extension of your structured learning. You can only create groups for topics where you've already demonstrated mastery in the core curriculum.
              </p>
            </div>

            {/* Group Name */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-foreground">Group Name</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Photosynthesis Exam Prep Squad"
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            {/* Group Settings Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-3">
                <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary" /> Target Deadline
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-12 rounded-xl border-border px-4",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarDays className="mr-2 h-4 w-4 text-primary" />
                      {date ? format(date, "PPP") : <span>Pick a deadline...</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-2xl border-border shadow-2xl" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      classNames={{
                        day_selected: "bg-primary text-white hover:bg-primary/90 rounded-xl",
                        day_today: "bg-primary/10 text-primary font-bold rounded-xl",
                        day: "h-9 w-9 p-0 font-normal hover:bg-primary/10 hover:text-primary rounded-xl transition-all",
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" /> Daily Session Time
                </label>
                <div className="flex items-center gap-2">
                  <TimePicker 
                    value={formData.daily_start_time}
                    onChange={(val) => setFormData({ ...formData, daily_start_time: val })}
                  />
                  <span className="text-muted-foreground text-xs font-bold">to</span>
                  <TimePicker 
                    value={formData.daily_end_time}
                    onChange={(val) => setFormData({ ...formData, daily_end_time: val })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Max Members
                </label>
                <Select 
                  value={formData.max_members.toString()}
                  onValueChange={(val) => setFormData({ ...formData, max_members: Number(val) })}
                >
                  <SelectTrigger className="w-full h-10 bg-muted border-border rounded-lg text-xs font-medium">
                    <SelectValue placeholder="Select members" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border">
                    <SelectItem value="3">3 Members (Recommended)</SelectItem>
                    <SelectItem value="4">4 Members</SelectItem>
                    <SelectItem value="5">5 Members</SelectItem>
                    <SelectItem value="6">6 Members</SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>

            {/* Privacy & Invitations */}
            <div className="pt-6 border-t border-border space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50 border border-border">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl ${formData.is_private ? 'bg-primary/10 text-primary' : 'bg-slate-500/10 text-slate-500'}`}>
                    {formData.is_private ? <ShieldAlert className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                      Private Group
                      {formData.is_private && <Badge variant="default" className="text-[10px] h-4">Invite Only</Badge>}
                    </h4>
                    <p className="text-xs text-muted-foreground">Only invited students can see and join this group.</p>
                  </div>
                </div>
                <Switch 
                  checked={formData.is_private}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_private: checked })}
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-primary" /> Invite Peers
                </label>
                
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input 
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInvitation(); } }}
                      placeholder="Enter peer's email address..."
                      className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={addInvitation}
                    disabled={isChecking}
                    className="rounded-xl h-12 px-4 gap-2 min-w-[100px]"
                  >
                    {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    {isChecking ? "Checking..." : "Add"}
                  </Button>
                </div>

                {formData.invitations.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 rounded-2xl bg-background border border-border min-h-[46px]">
                    {formData.invitations.map(email => (
                      <Badge 
                        key={email} 
                        variant="secondary" 
                        className="pl-2 pr-1 py-1 gap-1 text-xs rounded-lg group hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 transition-all"
                      >
                        {email}
                        <button 
                          type="button"
                          onClick={() => removeInvitation(email)}
                          className="p-0.5 rounded-md hover:bg-destructive hover:text-white transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                
                {!formData.is_private && formData.invitations.length === 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10">
                    <Shield className="w-4 h-4 text-primary" />
                    <p className="text-[10px] text-primary/80 leading-snug">
                      Your group is currently <span className="font-bold">Public</span>. Anyone master of this topic will be able to discover and join your session from the dashboard.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-border flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate("/discussions")}>
                Cancel
              </Button>
              <Button type="submit" className="gap-2 px-6" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {submitting ? "Creating..." : "Create Discussion"}
              </Button>
            </div>
          </form>

        </div>
    </div>
  );
}
