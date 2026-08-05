import { useState, useRef, useCallback } from "react";
import { Volume2, VolumeX, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoiceAssistProps {
  text: string;
  language?: "English" | "Chichewa";
  className?: string;
}

export default function VoiceAssist({ text, language = "English", className }: VoiceAssistProps) {
  const [speaking, setSpeaking] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const uttRef = useRef<SpeechSynthesisUtterance | null>(null);

  const getLangCode = (lang: "English" | "Chichewa") => {
    if (lang === "Chichewa") return "ny";
    return "en-US";
  };

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setLoading(false);
  }, []);

  const speak = useCallback(() => {
    if (!("speechSynthesis" in window)) return;

    if (speaking) {
      stop();
      return;
    }

    window.speechSynthesis.cancel();
    setLoading(true);

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang  = getLangCode(language);
    utter.rate  = 0.88;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
      language === "Chichewa"
        ? v.lang.startsWith("ny") || v.lang.startsWith("sw") || v.lang.startsWith("zu")
        : v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.default)
    );
    if (preferred) utter.voice = preferred;

    utter.onstart = () => { setLoading(false); setSpeaking(true); };
    utter.onend   = () => { setSpeaking(false); setLoading(false); };
    utter.onerror = () => { setSpeaking(false); setLoading(false); };

    uttRef.current = utter;
    window.speechSynthesis.speak(utter);
  }, [text, language, speaking, stop]);

  if (!("speechSynthesis" in window)) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={speak}
      className={cn(
        "h-8 gap-1.5 text-xs font-medium transition-all",
        speaking
          ? "text-primary bg-primary/10 hover:bg-primary/20"
          : "text-muted-foreground hover:text-foreground",
        className
      )}
      title={speaking ? "Stop reading" : `Read aloud in ${language}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : speaking ? (
        <Square className="w-3.5 h-3.5 fill-current" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
      {speaking ? "Stop" : "Read Aloud"}
    </Button>
  );
}

export function VoiceLanguageToggle({
  language,
  onChange,
}: {
  language: "English" | "Chichewa";
  onChange: (l: "English" | "Chichewa") => void;
}) {
  return (
    <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
      {(["English", "Chichewa"] as const).map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          className={cn(
            "px-2.5 py-1 rounded-md text-xs font-medium transition-all",
            language === l
              ? "bg-background shadow-sm text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {l === "Chichewa" ? "🇲🇼 Chichewa" : "🇬🇧 English"}
        </button>
      ))}
    </div>
  );
}
