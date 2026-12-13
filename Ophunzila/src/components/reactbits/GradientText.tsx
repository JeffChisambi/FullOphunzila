import type { CSSProperties, ReactNode } from "react";

interface GradientTextProps {
  children: ReactNode;
  className?: string;
  /** array of colors for the animated gradient */
  colors?: string[];
  animationSpeed?: number;
}

/**
 * React Bits – GradientText
 * Animated flowing gradient clipped to the text. Defaults to brand greens.
 */
const GradientText = ({
  children,
  className = "",
  colors = ["#16a064", "#1db87a", "#0d6644", "#1db87a", "#16a064"],
  animationSpeed = 6,
}: GradientTextProps) => {
  return (
    <span
      className={`rb-gradient-text ${className}`}
      style={
        {
          backgroundImage: `linear-gradient(90deg, ${colors.join(", ")})`,
          animationDuration: `${animationSpeed}s`,
        } as CSSProperties
      }
    >
      {children}
    </span>
  );
};

export default GradientText;
