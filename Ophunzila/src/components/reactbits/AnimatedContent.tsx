import { motion, useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface AnimatedContentProps {
  children: ReactNode;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  duration?: number;
  delay?: number;
  once?: boolean;
  className?: string;
}

/**
 * React Bits – AnimatedContent
 * Reveals children with a spring-eased slide + fade when scrolled into view.
 */
const AnimatedContent = ({
  children,
  distance = 40,
  direction = "vertical",
  reverse = false,
  duration = 0.7,
  delay = 0,
  once = true,
  className,
}: AnimatedContentProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-80px" });

  const axis = direction === "horizontal" ? "x" : "y";
  const offset = reverse ? -distance : distance;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, [axis]: offset }}
      animate={inView ? { opacity: 1, [axis]: 0 } : { opacity: 0, [axis]: offset }}
      transition={{
        type: "spring",
        stiffness: 90,
        damping: 20,
        mass: 0.9,
        duration,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedContent;
