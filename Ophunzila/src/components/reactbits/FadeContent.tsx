import { motion, useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface FadeContentProps {
  children: ReactNode;
  duration?: number;
  delay?: number;
  blur?: boolean;
  once?: boolean;
  className?: string;
}

/**
 * React Bits – FadeContent
 * Simple fade (optionally blur) in on scroll into view.
 */
const FadeContent = ({
  children,
  duration = 0.8,
  delay = 0,
  blur = false,
  once = true,
  className,
}: FadeContentProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, filter: blur ? "blur(8px)" : "blur(0px)" }}
      animate={
        inView
          ? { opacity: 1, filter: "blur(0px)" }
          : { opacity: 0, filter: blur ? "blur(8px)" : "blur(0px)" }
      }
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

export default FadeContent;
