import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, ChevronDown, Loader2, Sparkles } from "lucide-react";
import { sendTutorChat, type LessonContext } from "@/lib/api";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  text: string;
  suggestedReplies?: string[];
}

interface Props {
  lessonContext: LessonContext | null;
  open:         boolean;
  onClose:      () => void;
}

/* Hardcoded AI responses for MVP — replace with real AI API call when ready */
function generateMockResponse(question: string, ctx: LessonContext | null): string {
  const topic = ctx?.metadata.courseTitle ?? "this subject";
  const lessonTitle = ctx?.title ?? "this lesson";

  const lower = question.toLowerCase();

  if (lower.includes("explain") || lower.includes("what is") || lower.includes("what are")) {
    const excerpt = ctx?.textContent
      ? ctx.textContent.slice(0, 200) + "…"
      : null;
    return excerpt
      ? `Based on the lesson content:\n\n"${excerpt}"\n\nThis is a core concept in ${topic}. Try re-reading the lesson in Reading mode for the full explanation.`
      : `That is a great question about ${lessonTitle}. I recommend reviewing the lesson content and taking notes on the key concepts.`;
  }
  if (lower.includes("example") || lower.includes("show me")) {
    return `Here is a helpful way to think about ${lessonTitle}: try applying the concepts step by step. The reading section of this lesson contains worked examples you can follow.`;
  }
  if (lower.includes("quiz") || lower.includes("test") || lower.includes("pass")) {
    return `To pass the end-of-lesson quiz you need a score of 80% or higher. Make sure you understand all key points in ${lessonTitle} before attempting it. The Reading mode has all the details you need.`;
  }
  if (lower.includes("chichewa") || lower.includes("chitumbuka") || lower.includes("malawi")) {
    return `Ndikudziwa kuti mafunso a ${topic} amatha kukhala ovuta. Werengani ziphunzitso mosamala kuti mumvetse bwino. (I understand that ${topic} can be challenging. Read the notes carefully to understand well.)`;
  }
  return `Good question about ${lessonTitle}! I recommend going through the lesson content carefully — start with the Reading mode for a detailed explanation, then watch the Video if available. Feel free to ask me anything specific about the topic.`;
}

const SUGGESTIONS = [
  "Explain this lesson in simple terms",
  "Give me an example",
  "How do I pass the quiz?",
  "Explain in Chichewa",
];

function createWelcomeMessage(lessonContext: LessonContext | null): Message {
  return {
    role: "assistant",
    text: lessonContext
      ? `Hello! I'm your AI Tutor for **${lessonContext.title}**. Ask me anything about this lesson and we'll build the answer step by step.`
      : "Hello! I'm your AI Tutor. Ask me anything about this lesson.",
  };
}

export default function AITutorPanel({ lessonContext, open, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([createWelcomeMessage(lessonContext)]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const latestSuggestions =
    [...messages].reverse().find((message) => message.role === "assistant" && message.suggestedReplies?.length)?.suggestedReplies || SUGGESTIONS;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    setMessages([createWelcomeMessage(lessonContext)]);
    setInput("");
    setLoading(false);
  }, [lessonContext?.lessonId]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: "user", text: text.trim() };
    const nextMessages = [...messages, userMsg];
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendTutorChat({
        lessonId: lessonContext?.lessonId || null,
        messages: nextMessages,
      });

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: response.replyText,
          suggestedReplies: response.suggestedReplies,
        },
      ]);
    } catch (err: any) {
      toast.error(err?.message || "The tutor could not answer right now.");
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: "I couldn't reach the tutor model just now. Try that once more and we'll keep going one step at a time.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-primary/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center">
            <Bot size={14} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-none">AI Tutor</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-none">Ask anything about this lesson</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 min-h-0">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} gap-1.5`}>
            {/* Role Label */}
            <span className={`text-[9px] font-bold uppercase tracking-tight px-1 ${msg.role === "user" ? "text-muted-foreground" : "text-primary"}`}>
              {msg.role === "user" ? "You" : "AI Tutor"}
            </span>
            
            <div className={`flex gap-2 w-full ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${
                msg.role === "user" ? "bg-foreground" : "bg-primary"
              }`}>
                {msg.role === "user" ? (
                  <span className="text-background text-[8px] font-black">U</span>
                ) : (
                  <Bot size={11} className="text-white" />
                )}
              </div>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm relative ${
                msg.role === "user"
                  ? "bg-primary text-white rounded-tr-none"
                  : "bg-muted text-foreground rounded-tl-none border border-border/50"
              }`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div className={`absolute top-0 ${
                  msg.role === "user" 
                    ? "-right-1.5 w-3 h-3 bg-primary clip-path-bubble-right" 
                    : "-left-1.5 w-3 h-3 bg-muted border-l border-t border-border/50 clip-path-bubble-left"
                }`} />
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col items-start gap-1.5 animate-pulse">
            <span className="text-[9px] font-bold uppercase tracking-tight px-1 text-primary">AI Tutor</span>
            <div className="flex gap-2 w-full">
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1 shadow-sm">
                <Bot size={11} className="text-white" />
              </div>
              <div className="bg-muted border border-border/50 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm relative">
                <div className="flex gap-1 items-center">
                  {[0, 150, 300].map(delay => (
                    <div key={delay} className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                  ))}
                </div>
                <div className="absolute top-0 -left-1.5 w-3 h-3 bg-muted border-l border-t border-border/50 clip-path-bubble-left" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips */}
      {(messages.length <= 1 || latestSuggestions.length > 0) && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {latestSuggestions.map(s => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              disabled={loading}
              className="text-xs px-2.5 py-1 rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
            placeholder="Ask about this lesson…"
            className="flex-1 text-sm bg-muted/60 border border-border rounded-lg px-3 py-2 outline-none
              focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground/60"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="p-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
