import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  separator?: string;
  className?: string;
  once?: boolean;
}

/**
 * React Bits – CountUp
 * Eases a number from `from` to `to` when scrolled into view.
 * Supports prefix/suffix so brand stats like "10K+", "85%" keep their text.
 */
const CountUp = ({
  to,
  from = 0,
  duration = 1.8,
  delay = 0,
  prefix = "",
  suffix = "",
  decimals = 0,
  separator = "",
  className,
  once = true,
}: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once, margin: "-40px" });
  const [value, setValue] = useState(from);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    const startMs = delay * 1000;

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = now - start - startMs;
      if (elapsed < 0) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min(elapsed / (duration * 1000), 1);
      setValue(from + (to - from) * easeOut(progress));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [inView, to, from, duration, delay]);

  const formatted = value.toFixed(decimals);
  const withSep = separator
    ? formatted.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
    : formatted;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {withSep}
      {suffix}
    </span>
  );
};

export default CountUp;
