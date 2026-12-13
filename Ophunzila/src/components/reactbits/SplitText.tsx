import { motion, useInView, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  splitBy?: "words" | "chars";
  once?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  children?: ReactNode;
}

/**
 * React Bits – SplitText
 * Splits text into words (or chars) and reveals each with a
 * blur + slide-up spring, staggered, when scrolled into view.
 * Preserves whitespace so headline layout is unchanged.
 */
const SplitText = ({
  text,
  className,
  delay = 0,
  stagger = 0.045,
  splitBy = "words",
  once = true,
}: SplitTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once, margin: "-40px" });

  const units = splitBy === "chars" ? text.split("") : text.split(" ");

  const container: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  const child: Variants = {
    hidden: { opacity: 0, y: "0.5em", filter: "blur(8px)" },
    visible: {
      opacity: 1,
      y: "0em",
      filter: "blur(0px)",
      transition: { type: "spring", stiffness: 200, damping: 24 },
    },
  };

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ display: "inline" }}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      aria-label={text}
    >
      {units.map((unit, i) => (
        <span
          key={i}
          style={{ display: "inline-block", whiteSpace: "pre", overflow: "hidden" }}
        >
          <motion.span
            variants={child}
            style={{ display: "inline-block", willChange: "transform, filter, opacity" }}
          >
            {unit}
          </motion.span>
          {splitBy === "words" && i < units.length - 1 ? " " : ""}
        </span>
      ))}
    </motion.span>
  );
};

export default SplitText;
