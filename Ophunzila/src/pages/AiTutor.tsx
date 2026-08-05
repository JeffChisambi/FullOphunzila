import { useState, useRef, useEffect, type FormEvent } from "react";
import { useSearchParams, useOutletContext } from "react-router-dom";
import {
  Copy, Check, Mic, Paperclip, Zap,
  Ruler, Book, Dna, FlaskConical, Languages, Lightbulb, FileText, RefreshCw,
  BookOpen, ChevronDown, Trash2, Bot, Sparkles, Send, Volume2, VolumeX,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { sendTutorChat, generateTutorSpeech } from "@/lib/api";
import { toast } from "sonner";

/* ----------------------------------------------
   Subject / prompt data
---------------------------------------------- */
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";
import TranslateLessonsIcon from "@/assets/customIcons/TranslateLessonsIcon";
import GiveExamplesIcon from "@/assets/customIcons/GiveExamplesIcon";
import AskQuestionsIcon from "@/assets/customIcons/AskQuestionsIcon";
import AnswerAnytimeIcon from "@/assets/customIcons/AnswerAnytimeIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import ChemistryIcon from "@/assets/customIcons/subjecticons/ChemistryIcon";
import EnglishIcon from "@/assets/customIcons/subjecticons/EnglishIcon";
import BiologyIcon from "@/assets/customIcons/subjecticons/BiologyIcon";
import MathematicsIcon from "@/assets/customIcons/subjecticons/MathematicsIcon";

/* -- Subject / prompt data -- */
const SUBJECTS = [
  { value: "general",  label: "All Subjects", icon: SubjectsIcon },
  { value: "math",     label: "Mathematics",  icon: MathematicsIcon },
  { value: "english",  label: "English",      icon: EnglishIcon },
  { value: "chichewa", label: "Chichewa",     icon: EnglishIcon },
  { value: "biology",  label: "Biology",      icon: BiologyIcon },
  { value: "science",  label: "Phys. Science", icon: ChemistryIcon },
];

const QUICK_PROMPTS = [
  { label: "Explain in Chichewa", icon: TranslateLessonsIcon },
  { label: "Give me examples",    icon: GiveExamplesIcon },
  { label: "Summarize this topic", icon: AskQuestionsIcon },
  { label: "Help me revise",      icon: AnswerAnytimeIcon },
];

/* ----------------------------------------------
   Rich text renderer
---------------------------------------------- */
interface Block {
  type: "para" | "header" | "bullets" | "numbered";
  content: string[];
}

function parseBlocks(text: string): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  let current: Block | null = null;

  const flush = () => {
    if (current) { blocks.push(current); current = null; }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) { flush(); continue; }

    const isHeader   = /^\*\*[^*]+\*\*:?\s*$/.test(line);
    const isBullet   = /^[•-]\s/.test(line);
    const isNumbered = /^\d+[.)]\s/.test(line);

    if (isHeader) {
      flush();
      blocks.push({ type: "header", content: [line.replace(/^\*\*/, "").replace(/\*\*:?\s*$/, "")] });
    } else if (isBullet) {
      if (!current || current.type !== "bullets") { flush(); current = { type: "bullets", content: [] }; }
      current.content.push(line.replace(/^[•-]\s+/, ""));
    } else if (isNumbered) {
      if (!current || current.type !== "numbered") { flush(); current = { type: "numbered", content: [] }; }
      current.content.push(line.replace(/^\d+[.)]\s+/, ""));
    } else {
      if (!current || current.type !== "para") { flush(); current = { type: "para", content: [] }; }
      current.content.push(line);
    }
  }

  flush();
  return blocks;
}

function renderInline(text: string, keyBase: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const m = part.match(/^\*\*(.+)\*\*$/);
    if (m) {
      return (
        <strong key={`${keyBase}-${i}`} className="font-semibold text-primary bg-primary/8 px-0.5 rounded">
          {m[1]}
        </strong>
      );
    }
    return <span key={`${keyBase}-${i}`}>{part}</span>;
  });
}

function AiMessageBody({ text }: { text: string }) {
  const blocks = parseBlocks(text);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-foreground">
      {blocks.map((block, bi) => {
        if (block.type === "header") {
          return (
            <div key={bi} className="flex items-center gap-2 mt-1">
              <span className="w-1 h-4 bg-primary rounded-full shrink-0" />
              <p className="font-heading font-semibold text-foreground text-sm">
                {renderInline(block.content[0], `h${bi}`)}
              </p>
            </div>
          );
        }

        if (block.type === "bullets") {
          return (
            <ul key={bi} className="space-y-1.5 pl-1">
              {block.content.map((item, ii) => (
                <li key={ii} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-primary/20 border border-primary/40 shrink-0 flex items-center justify-center">
                    <span className="w-1 h-1 rounded-full bg-primary" />
                  </span>
                  <span className="text-foreground">{renderInline(item, `b${bi}-${ii}`)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "numbered") {
          return (
            <ol key={bi} className="space-y-1.5 pl-1">
              {block.content.map((item, ii) => (
                <li key={ii} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-5 h-5 rounded-lg bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0 leading-none">
                    {ii + 1}
                  </span>
                  <span className="text-foreground">{renderInline(item, `n${bi}-${ii}`)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bi} className="text-foreground/90 leading-relaxed">
            {renderInline(block.content.join(" "), `p${bi}`)}
          </p>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------
   Action buttons
---------------------------------------------- */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    const plain = text.replace(/\*\*/g, "").replace(/^[•-]\s/gm, "• ");
    navigator.clipboard.writeText(plain).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      onClick={handleCopy}
      title={copied ? "Copied!" : "Copy response"}
      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
        copied
          ? "text-primary bg-primary/10 border border-primary/30"
          : "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent"
      }`}
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function SpeakButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function handleSpeak() {
    if (speaking) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);

    try {
      // Try high-quality AI voice via ElevenLabs
      const audioUrl = await generateTutorSpeech(text);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        fallbackToBrowserTTS();
      };
      
      audio.play();
    } catch (err) {
      console.error("ElevenLabs error, falling back to browser:", err);
      fallbackToBrowserTTS();
    }
  }

  function fallbackToBrowserTTS() {
    const plain = text.replace(/\*\*/g, "").replace(/^[•-]\s/gm, "").replace(/\n/g, " ");
    const utterance = new SpeechSynthesisUtterance(plain);
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = 
      voices.find(v => v.name.includes("Natural") && v.lang.includes("en")) || 
      voices.find(v => v.name.includes("Google") && v.lang.includes("en")) ||
      voices.find(v => v.lang.startsWith("en"));
    
    if (premiumVoice) utterance.voice = premiumVoice;
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    // Pre-load voices for fallback
    window.speechSynthesis.getVoices();
    const handleVoicesChanged = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", handleVoicesChanged);

    return () => {
      if (audioRef.current) audioRef.current.pause();
      window.speechSynthesis.cancel();
      window.speechSynthesis.removeEventListener("voiceschanged", handleVoicesChanged);
    };
  }, []);

  return (
    <button
      onClick={handleSpeak}
      title={speaking ? "Stop speaking" : "Read aloud"}
      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
        speaking
          ? "text-primary bg-primary/10 border border-primary/30 animate-pulse"
          : "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent"
      }`}
    >
      {speaking ? <VolumeX size={11} /> : <Volume2 size={11} />}
      {speaking ? "Stop" : "Speak"}
    </button>
  );
}

/* ----------------------------------------------
   Message type
---------------------------------------------- */
type Message = {
  id: number;
  role: "user" | "ai";
  text: string;
  time: Date;
  suggestedReplies?: string[];
};

/* ----------------------------------------------
   Main component
---------------------------------------------- */
export default function AiTutor() {
  const [searchParams]  = useSearchParams();
  const { user }        = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput]       = useState(searchParams.get("q") ?? "");
  const [subject, setSubject]   = useState("general");
  const [isTyping, setIsTyping] = useState(false);
  const [showSubjectMenu, setShowSubjectMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);
  const [showPrompts, setShowPrompts] = useState(true);
  const { setTitle, setSubtitle: setSubtitleCtx, setNoPadding, setHeaderRight } = useOutletContext<DashboardLayoutContext>();

  /* Close dropdown on click outside */
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowSubjectMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectedSubject = SUBJECTS.find(s => s.value === subject) || SUBJECTS[0];
  const latestAiSuggestions =
    [...messages].reverse().find((message) => message.role === "ai" && message.suggestedReplies?.length)?.suggestedReplies || [];
  const chipPrompts = latestAiSuggestions.length > 0
    ? latestAiSuggestions
    : QUICK_PROMPTS.map((prompt) => prompt.label);

  const userInitials = user?.name
    ? user.name.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  /* Auto-send pre-filled question from dashboard */
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      const id = setTimeout(() => { send(q); setInput(""); }, 400);
      return () => clearTimeout(id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const send = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const userMsg: Message = { id: Date.now(), role: "user", text: text.trim(), time: new Date() };
    const nextMessages = [...messages, userMsg];
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setShowPrompts(false);
    setIsTyping(true);

    try {
      const response = await sendTutorChat({
        subject,
        messages: nextMessages.map((message) => ({
          role: message.role === "ai" ? "assistant" : "user",
          text: message.text,
        })),
      });

      const aiMsg: Message = {
        id: Date.now() + 1,
        role: "ai",
        text: response.replyText,
        time: new Date(),
        suggestedReplies: response.suggestedReplies,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      toast.error(err?.message || "The tutor could not answer right now.");
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "ai",
          text: "I hit a problem reaching the tutor model just now. Try sending that again and we'll continue step by step.",
          time: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const clearChat    = () => { setMessages([]); setIsTyping(false); setShowPrompts(true); };

  useEffect(() => {
    setTitle("AI Tutor");
    setSubtitleCtx("Ask anything about your studies");
    setNoPadding(true);
    setHeaderRight(
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block" ref={dropdownRef}>
          <button
            onClick={() => setShowSubjectMenu(!showSubjectMenu)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              showSubjectMenu
                ? "border-primary bg-primary/5 text-primary shadow-sm"
                : "border-border bg-muted hover:bg-background hover:border-primary/30 text-muted-foreground hover:text-primary"
            }`}
          >
            <selectedSubject.icon size={14} className={showSubjectMenu ? "text-primary" : ""} />
            {selectedSubject.label}
            <ChevronDown size={12} className={`transition-transform duration-200 ${showSubjectMenu ? "rotate-180" : ""}`} />
          </button>
          {showSubjectMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-1.5">
                {SUBJECTS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => { setSubject(s.value); setShowSubjectMenu(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      subject === s.value
                        ? "bg-primary text-white shadow-md shadow-primary/20"
                        : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                    }`}
                  >
                    <s.icon size={14} />
                    {s.label}
                    {subject === s.value && <Check size={12} className="ml-auto" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors p-1.5 rounded-lg hover:bg-muted"
            title="Reset Chat"
          >
            <Trash2 size={14} />
          </button>
        )}
        <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800/40 px-2.5 py-1 rounded-full shrink-0">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[9px] text-green-700 dark:text-green-400 font-bold uppercase hidden xs:block">Online</span>
        </div>
      </div>
    );
    return () => { setHeaderRight(undefined); setNoPadding(false); };
  }, [showSubjectMenu, subject, messages.length, selectedSubject, setTitle, setSubtitleCtx, setNoPadding, setHeaderRight]);

  /* ══════════════════════════════════════════ RENDER ══════════════════════════════════════════ */
  return (
      <div className="flex flex-col h-[calc(100vh-57px)] w-full relative">
        
        {/* -- Mobile Subject bar -- */}
        <div className="sm:hidden shrink-0 flex items-center justify-between px-4 py-2 border-b border-border bg-card/50">
          <div className="relative flex-1">
            <selectedSubject.icon size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full appearance-none bg-muted text-foreground text-[11px] font-medium pl-8 pr-7 py-1.5 rounded-lg border border-border outline-none"
            >
              {SUBJECTS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* -- Messages Area -- */}
        <div className="flex-1 overflow-y-auto px-4 lg:px-6 py-6 space-y-6 scroll-smooth bg-transparent custom-scrollbar">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <h2 className="font-heading font-bold text-foreground text-xl lg:text-2xl mb-1">
                Hi{user?.name ? `, ${user.name.split(" ")[0]}` : ""}!
              </h2>
              <p className="text-sm text-muted-foreground mb-8 max-w-sm leading-relaxed">
                I'm your MSCE AI Tutor. Ask me anything about your studies — I'll explain, quiz, and guide you.
              </p>

              {showPrompts && (
                <div className="w-full max-w-2xl space-y-4">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">Get started with a shortcut</p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {QUICK_PROMPTS.map((p, i) => (
                      <button
                        key={i}
                        onClick={() => send(p.label)}
                        className="text-xs font-medium text-foreground bg-card border border-border rounded-full px-4 py-2 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all shadow-sm"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-3 w-full ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 overflow-hidden ${
                    msg.role === "user" ? "bg-muted" : "bg-primary"
                  }`}>
                    {msg.role === "user" ? (
                      user?.avatar_url ? (
                        <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary text-[10px] font-bold">{userInitials}</span>
                      )
                    ) : (
                      <Bot size={16} className="text-white" />
                    )}
                  </div>

                  <div className={`flex flex-col gap-1.5 max-w-[85%] sm:max-w-[70%] ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tight px-1">
                      {msg.role === "user" ? "You" : "AI Tutor"}
                    </span>

                    {msg.role === "ai" ? (
                      <div className="bg-card border border-border rounded-2xl rounded-tl-none px-4 py-3 shadow-sm relative">
                        <AiMessageBody text={msg.text} />
                        <div className="absolute top-0 -left-1.5 w-3 h-3 bg-card border-l border-t border-border clip-path-bubble-left" />
                      </div>
                    ) : (
                      <div className="bg-primary text-white rounded-2xl rounded-tr-none px-4 py-3 shadow-sm relative">
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                        <div className="absolute top-0 -right-1.5 w-3 h-3 bg-primary clip-path-bubble-right" />
                      </div>
                    )}

                    <div className={`flex items-center gap-2 px-1 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                      <span className="text-[10px] text-muted-foreground">
                        {msg.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {msg.role === "ai" && (
                        <div className="flex items-center gap-2">
                          <SpeakButton text={msg.text} />
                          <CopyButton text={msg.text} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 items-start w-full">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-primary uppercase tracking-tight px-1">AI Tutor</span>
                    <div className="bg-card border border-border rounded-2xl rounded-tl-none px-5 py-4 shadow-sm relative">
                      <div className="flex gap-1.5 items-center">
                        {[0, 150, 300].map(delay => (
                          <div key={delay} className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                        ))}
                      </div>
                      <div className="absolute top-0 -left-1.5 w-3 h-3 bg-card border-l border-t border-border clip-path-bubble-left" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* -- Input area -- */}
        <div className="shrink-0 border-t border-border bg-card/95 backdrop-blur-sm px-4 lg:px-6 pt-3 pb-4 space-y-3 z-20">
          <div className="max-w-4xl mx-auto w-full space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              {chipPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => send(prompt)}
                  disabled={isTyping}
                  className="shrink-0 flex items-center gap-1.5 text-xs font-semibold bg-muted hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/30 text-foreground px-4 py-2 rounded-full transition-all disabled:opacity-40 whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 items-end">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Ask a question about your MSCE studies..."
                  disabled={isTyping}
                  autoComplete="off"
                  className="w-full bg-muted rounded-xl pl-4 pr-20 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none border border-border focus:border-primary/40 transition-colors disabled:opacity-60 min-h-[48px]"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button type="button" title="Attach" className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-colors"><Paperclip size={14} /></button>
                  <button type="button" title="Mic" className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Mic size={14} /></button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-40 shrink-0 shadow-sm"
              >
                <Send size={16} className="text-white" />
              </button>
            </form>
            <p className="text-center text-[10px] text-muted-foreground/60 uppercase tracking-wider">
              Ophunzila AI Tutor • MSCE Syllabus Support
            </p>
          </div>
        </div>
    </div>
  );
}
