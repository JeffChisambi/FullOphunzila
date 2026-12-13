import {
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type MouseEvent,
} from "react";

interface SpotlightCardProps {
  children: ReactNode;
  /** classes for the card shell (padding, border, radius, layout) */
  className?: string;
  /** classes for the inner content wrapper (sits above the spotlight) */
  innerClassName?: string;
  /** rgba spotlight color – defaults to brand green glow */
  spotlightColor?: string;
  style?: CSSProperties;
}

/**
 * React Bits – SpotlightCard
 * A radial spotlight follows the cursor across the card. Purely additive:
 * pass the existing card classes via `className` to keep brand styling,
 * and the inner layout (flex/align) via `innerClassName`.
 */
const SpotlightCard = ({
  children,
  className = "",
  innerClassName = "",
  spotlightColor = "rgba(22,160,100,0.18)",
  style,
}: SpotlightCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative ${className}`}
      style={{ isolation: "isolate", ...style }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          zIndex: 0,
          opacity,
          borderRadius: "inherit",
          background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 60%)`,
        }}
      />
      <div className={`relative z-10 h-full w-full ${innerClassName}`}>{children}</div>
    </div>
  );
};

export default SpotlightCard;
