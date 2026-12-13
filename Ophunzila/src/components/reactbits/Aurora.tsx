import type { CSSProperties } from "react";

interface AuroraProps {
  className?: string;
  /** brand-tinted blob colors */
  colors?: [string, string, string];
  /** overall opacity of the effect */
  intensity?: number;
  style?: CSSProperties;
}

/**
 * React Bits – Aurora (lightweight CSS variant)
 * Soft, slowly drifting colored blobs behind content. No canvas/WebGL, so it
 * stays cheap and matches the brand's organic blob aesthetic.
 */
const Aurora = ({
  className = "",
  colors = ["#7ecba0", "#1db87a", "#a8dfc0"],
  intensity = 0.55,
  style,
}: AuroraProps) => {
  return (
    <div
      aria-hidden="true"
      className={`rb-aurora ${className}`}
      style={{ opacity: intensity, ...style }}
    >
      <span className="rb-aurora__blob rb-aurora__blob--1" style={{ background: colors[0] }} />
      <span className="rb-aurora__blob rb-aurora__blob--2" style={{ background: colors[1] }} />
      <span className="rb-aurora__blob rb-aurora__blob--3" style={{ background: colors[2] }} />
    </div>
  );
};

export default Aurora;
