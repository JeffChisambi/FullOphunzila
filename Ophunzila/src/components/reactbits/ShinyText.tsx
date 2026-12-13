import type { CSSProperties, ReactNode } from "react";

interface ShinyTextProps {
  children: ReactNode;
  disabled?: boolean;
  speed?: number;
  className?: string;
  /** highlight color for the moving sheen */
  shine?: string;
  style?: CSSProperties;
}

/**
 * React Bits – ShinyText
 * A moving highlight sweep across text/element. Uses a masked
 * gradient so it works over any base color (here, white pill text).
 */
const ShinyText = ({
  children,
  disabled = false,
  speed = 4,
  className = "",
  shine = "rgba(255,255,255,0.9)",
  style,
}: ShinyTextProps) => {
  return (
    <span
      className={`rb-shiny ${disabled ? "" : "rb-shiny--anim"} ${className}`}
      style={
        {
          "--rb-shine": shine,
          "--rb-shine-speed": `${speed}s`,
          ...style,
        } as CSSProperties
      }
    >
      {children}
    </span>
  );
};

export default ShinyText;
