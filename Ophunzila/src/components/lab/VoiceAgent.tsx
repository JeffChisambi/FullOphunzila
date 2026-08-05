import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Volume2, VolumeX, Sparkles } from "lucide-react";
import { generateTutorSpeech } from "@/lib/api";

interface VoiceAgentProps {
  text: string;
  isActive: boolean;
  onComplete?: () => void;
}

export default function VoiceAgent({ text, isActive, onComplete }: VoiceAgentProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bars, setBars] = useState<number[]>(new Array(12).fill(4));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsSpeaking(false);
    setBars(new Array(12).fill(4));
  };

  const startSpeaking = async (txt: string) => {
    stopSpeaking();
    setIsSpeaking(true);

    try {
      const audioUrl = await generateTutorSpeech(txt);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        stopSpeaking();
        if (onComplete) onComplete();
        URL.revokeObjectURL(audioUrl);
      };

      audio.onerror = () => {
        stopSpeaking();
        URL.revokeObjectURL(audioUrl);
      };

      // Animation for frequency bars
      intervalRef.current = setInterval(() => {
        setBars(new Array(12).fill(0).map(() => Math.floor(Math.random() * 16) + 4));
      }, 100);

      audio.play();
    } catch (err) {
      console.error("VoiceAgent error:", err);
      stopSpeaking();
    }
  };

  useEffect(() => {
    if (isActive && text) {
      startSpeaking(text);
    } else {
      stopSpeaking();
    }

    return () => stopSpeaking();
  }, [isActive, text]);

  return (
    <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 px-4 py-2 rounded-2xl shadow-sm backdrop-blur-md">
      <div className="flex items-center gap-1 h-6 w-16">
        {bars.map((height, i) => (
          <motion.div
            key={i}
            animate={{ height: isSpeaking ? height : 4 }}
            className="w-1 bg-primary rounded-full"
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          />
        ))}
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-primary animate-pulse" />
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider">AI Explainer</span>
        </div>
        <span className="text-[9px] text-muted-foreground font-medium leading-none">Speaking...</span>
      </div>
    </div>
  );
}

export function ExplainerToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
        active
          ? "border-primary bg-primary/10 text-primary shadow-sm"
          : "border-border bg-muted hover:bg-background text-muted-foreground"
      }`}
    >
      {active ? <Volume2 size={14} /> : <VolumeX size={14} />}
      Explainer Mode
      <div className={`w-8 h-4 rounded-full relative transition-colors ${active ? "bg-primary" : "bg-muted-foreground/30"}`}>
        <motion.div
          animate={{ x: active ? 16 : 2 }}
          className="absolute top-1 w-2 h-2 bg-white rounded-full"
        />
      </div>
    </button>
  );
}
