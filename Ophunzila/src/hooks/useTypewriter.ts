import { useState, useEffect, useRef, useCallback } from "react";

interface UseTypewriterOptions {
  speed?: number;
  onComplete?: () => void;
}

export function useTypewriter(text: string, options: UseTypewriterOptions = {}) {
  const { speed = 18, onComplete } = options;
  const [displayed, setDisplayed]   = useState("");
  const [isPlaying, setIsPlaying]   = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const indexRef    = useRef(0);
  const timerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textRef     = useRef(text);

  useEffect(() => {
    textRef.current = text;
    indexRef.current = 0;
    setDisplayed("");
    setIsPlaying(true);
    setIsComplete(false);
  }, [text]);

  const tick = useCallback(() => {
    if (indexRef.current >= textRef.current.length) {
      setIsComplete(true);
      setIsPlaying(false);
      onComplete?.();
      return;
    }
    setDisplayed(textRef.current.slice(0, indexRef.current + 1));
    indexRef.current += 1;
    timerRef.current = setTimeout(tick, speed);
  }, [speed, onComplete]);

  useEffect(() => {
    if (!isPlaying || isComplete) return;
    timerRef.current = setTimeout(tick, speed);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, isComplete, tick, speed]);

  const skip = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setDisplayed(textRef.current);
    indexRef.current = textRef.current.length;
    setIsComplete(true);
    setIsPlaying(false);
  }, []);

  const pause = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (!isComplete) setIsPlaying(true);
  }, [isComplete]);

  return { displayed, isPlaying, isComplete, skip, pause, play };
}
