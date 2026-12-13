import type { CSSProperties, ElementType, ReactNode } from "react";

interface StarBorderProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** color of the travelling glow */
  color?: string;
  speed?: string;
  thickness?: number;
  style?: CSSProperties;
  [key: string]: unknown;
}

/**
 * React Bits – StarBorder
 * An animated glow travels around the border of the element. The inner
 * content keeps its own brand styling; this only adds the moving accent.
 */
const StarBorder = ({
  children,
  as: Component = "div",
  className = "",
  color = "#1db87a",
  speed = "5s",
  thickness = 1,
  style,
  ...rest
}: StarBorderProps) => {
  return (
    <Component
      className={`rb-star-border ${className}`}
      style={{ padding: `${thickness}px`, ...style } as CSSProperties}
      {...rest}
    >
      <span
        className="rb-star-border__glow rb-star-border__glow--bottom"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 12%)`,
          animationDuration: speed,
        }}
      />
      <span
        className="rb-star-border__glow rb-star-border__glow--top"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 12%)`,
          animationDuration: speed,
        }}
      />
      <div className="rb-star-border__inner">{children}</div>
    </Component>
  );
};

export default StarBorder;
